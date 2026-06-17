import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './user.entity';
import { Role } from './role.entity';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  /**
   * Find user details by email including roles and nested permissions
   */
  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
    });
  }

  /**
   * Find details by UUID
   */
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng.');
    }
    return user;
  }

  /**
   * Create user with hashed credentials and role assignments
   */
  async create(dto: CreateUserDto): Promise<User> {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email này đã được sử dụng trên hệ thống.');
    }

    // Secure hashing using bcrypt with cost 12
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const user = this.userRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      status: 'active',
      failedLoginAttempts: 0,
    });

    if (dto.roles && dto.roles.length > 0) {
      const roles = await this.roleRepository.find({
        where: { name: In(dto.roles) },
      });
      user.roles = roles;
    } else {
      // Default fallback is viewer
      const defaultRole = await this.roleRepository.findOne({ where: { name: 'viewer' } });
      user.roles = defaultRole ? [defaultRole] : [];
    }

    return await this.userRepository.save(user);
  }

  /**
   * Retrieve list of all users
   */
  async findAll(): Promise<User[]> {
    return await this.userRepository.find({
      relations: ['roles'],
      order: { createdAt: 'DESC' }
    });
  }

  /**
   * Update profile parameters and privileges
   */
  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);

    if (dto.name) user.name = dto.name;
    if (dto.status) user.status = dto.status;

    if (dto.roles) {
      const roles = await this.roleRepository.find({
        where: { name: In(dto.roles) },
      });
      user.roles = roles;
    }

    return await this.userRepository.save(user);
  }

  /**
   * Remove user
   */
  async delete(id: string): Promise<void> {
    const user = await this.findById(id);
    await this.userRepository.remove(user);
  }

  /**
   * Compile and return flattened permission coordinates for speed optimization
   */
  async resolvePermissions(id: string): Promise<Array<[string, string]>> {
    const user = await this.findById(id);
    const permissions: Array<[string, string]> = [];
    
    user.roles?.forEach(role => {
      role.permissions?.forEach(p => {
        // Deduplicate
        const exists = permissions.some(([res, act]) => res === p.resource && act === p.action);
        if (!exists) {
          permissions.push([p.resource, p.action]);
        }
      });
    });

    return permissions;
  }

  /**
   * Record a locking attempt increments, block user if exceeding threshold of 5 attempts
   */
  async incrementFailedAttempts(id: string): Promise<void> {
    const user = await this.findById(id);
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= 5) {
      user.status = 'locked';
    }
    await this.userRepository.save(user);
  }

  /**
   * Clear login attempts metrics
   */
  async resetFailedAttempts(id: string): Promise<void> {
    const user = await this.findById(id);
    user.failedLoginAttempts = 0;
    await this.userRepository.save(user);
  }

  /**
   * Update last login timestamp
   */
  async updateLastLogin(id: string): Promise<void> {
    const user = await this.findById(id);
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);
  }
}
