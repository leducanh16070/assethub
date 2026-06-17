import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OwnershipNetwork } from '../ownership-network.entity';
import { AddOwnershipLinkDto } from '../dto/asset.dto';

export interface OwnershipTreeNode {
  entityId: string;
  entityType: string;
  directPercentage: number;
  cumulativePercentage: number;
  relationshipType: string;
  depth: number;
  children: OwnershipTreeNode[];
}

export interface FlatInfluenceSummary {
  entityId: string;
  entityType: string;
  cumulativePercentage: number;
  paths: Array<{
    pathStr: string;
    indirectPercentage: number;
  }>;
}

@Injectable()
export class OwnershipNetworkService {
  constructor(
    @InjectRepository(OwnershipNetwork)
    private readonly networkRepository: Repository<OwnershipNetwork>,
  ) {}

  /**
   * Add a new ownership/influence link in the network map
   */
  async addLink(dto: AddOwnershipLinkDto): Promise<OwnershipNetwork> {
    if (dto.parentEntityId === dto.childEntityId) {
      throw new BadRequestException('Mã thực thể cha và con không được trùng nhau để tránh vòng lặp tự phản xạ.');
    }

    // Check if link already exists
    const existing = await this.networkRepository.findOne({
      where: {
        parentEntityId: dto.parentEntityId,
        childEntityId: dto.childEntityId,
      },
    });

    if (existing) {
      existing.ownershipPercentage = dto.ownershipPercentage;
      existing.relationshipType = dto.relationshipType || existing.relationshipType;
      existing.notes = dto.notes || existing.notes;
      return await this.networkRepository.save(existing);
    }

    const link = this.networkRepository.create({
      parentEntityId: dto.parentEntityId,
      parentEntityType: dto.parentEntityType,
      childEntityId: dto.childEntityId,
      childEntityType: dto.childEntityType,
      ownershipPercentage: dto.ownershipPercentage,
      relationshipType: dto.relationshipType || 'owns',
      notes: dto.notes,
    });

    return await this.networkRepository.save(link);
  }

  /**
   * Remove a link
   */
  async removeLink(parentId: string, childId: string): Promise<{ success: boolean; message: string }> {
    const link = await this.networkRepository.findOne({
      where: {
        parentEntityId: parentId,
        childEntityId: childId,
      },
    });

    if (!link) {
      throw new NotFoundException(`Không tìm thấy mối liên kết sở hữu giữa cha: ${parentId} và con: ${childId}`);
    }

    await this.networkRepository.remove(link);
    return { success: true, message: 'Xóa liên kết sở hữu thành công.' };
  }

  /**
   * Build complete ownership tree starting recursively from any company/individual ID
   */
  async getOwnershipTree(rootEntityId: string): Promise<{
    rootEntityId: string;
    tree: OwnershipTreeNode | null;
    influenceList: FlatInfluenceSummary[];
  }> {
    // 1. Load all links to form in-memory graph (ideal for faster processing & recursive operations without DB-chatter)
    const allLinks = await this.networkRepository.find();

    // Group links by parentEntityId for fast access
    const parentToChildrenMap = new Map<string, OwnershipNetwork[]>();
    for (const link of allLinks) {
      const list = parentToChildrenMap.get(link.parentEntityId) || [];
      list.push(link);
      parentToChildrenMap.set(link.parentEntityId, list);
    }

    // Identify the entry node type (defaulting to client if not known)
    let rootType = 'client';
    const rootAsChild = allLinks.find((l) => l.childEntityId === rootEntityId);
    if (rootAsChild) {
      rootType = rootAsChild.childEntityType;
    } else {
      const rootAsParent = allLinks.find((l) => l.parentEntityId === rootEntityId);
      if (rootAsParent) {
        rootType = rootAsParent.parentEntityType;
      }
    }

    const flatSummaries = new Map<string, FlatInfluenceSummary>();

    // 2. Recursive function to traverse the ownership tree
    const traverse = (
      currentId: string,
      currentType: string,
      currentCumPercentage: number,
      depth: number,
      visited: Set<string>,
      path: string[],
    ): OwnershipTreeNode | null => {
      // Create visited snapshot to safely support multiple different paths to the same entity on different branches
      // but strictly guard against cyclic loops on the current branch path
      if (visited.has(currentId)) {
        return null; // Stop branch traversal to avoid infinite recursion
      }

      const activeVisited = new Set(visited);
      activeVisited.add(currentId);

      const activePath = [...path, currentId];

      const childrenLinks = parentToChildrenMap.get(currentId) || [];
      const childrenNodes: OwnershipTreeNode[] = [];

      for (const link of childrenLinks) {
        const directPct = Number(link.ownershipPercentage) || 0;
        const nextCumPct = currentCumPercentage * (directPct / 100);

        const childNode = traverse(
          link.childEntityId,
          link.childEntityType || 'client',
          nextCumPct,
          depth + 1,
          activeVisited,
          activePath,
        );

        if (childNode) {
          // Track overall summarized flat influence calculation
          const childId = link.childEntityId;
          const pct = Math.round(nextCumPct * 100) / 100;

          let summary = flatSummaries.get(childId);
          if (!summary) {
            summary = {
              entityId: childId,
              entityType: link.childEntityType || 'client',
              cumulativePercentage: 0,
              paths: [],
            };
            flatSummaries.set(childId, summary);
          }

          summary.paths.push({
            pathStr: activePath.join(' -> ') + ' -> ' + childId,
            indirectPercentage: pct,
          });

          // Cumulative direct/indirect ownership sums up if there are multiple branches
          summary.cumulativePercentage = Math.round((summary.cumulativePercentage + pct) * 100) / 100;

          // Push child tree entry
          childrenNodes.push({
            entityId: link.childEntityId,
            entityType: link.childEntityType || 'client',
            directPercentage: directPct,
            cumulativePercentage: pct,
            relationshipType: link.relationshipType || 'owns',
            depth: depth + 1,
            children: childNode.children,
          });
        }
      }

      return {
        entityId: currentId,
        entityType: currentType,
        directPercentage: 100, // Self starts at 100%
        cumulativePercentage: Math.round(currentCumPercentage * 100) / 100,
        relationshipType: 'root',
        depth,
        children: childrenNodes,
      };
    };

    // Begin traversal
    const tree = traverse(rootEntityId, rootType, 100, 0, new Set<string>(), []);

    // Format influence summary sorted from highest influence to lowest
    const influenceList = Array.from(flatSummaries.values()).sort(
      (a, b) => b.cumulativePercentage - a.cumulativePercentage,
    );

    return {
      rootEntityId,
      tree,
      influenceList,
    };
  }
}
