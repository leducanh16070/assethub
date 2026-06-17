// services/projectService.ts
import { db, ProjectAssignment, Project } from './db.ts';

export async function getUserProjects(userId: string): Promise<Array<Project & { roleInProject: 'manager' | 'analyst' }>> {
  // Lấy các phân công trực tiếp
  const userAssignments = db.assignments.filter(pa => pa.userId === userId);
  
  const assignedProjects: Array<Project & { roleInProject: 'manager' | 'analyst' }> = [];
  
  userAssignments.forEach(pa => {
    const proj = db.projects.find(p => p.id === pa.projectId && p.status === 'active');
    if (proj) {
      assignedProjects.push({
        ...proj,
        roleInProject: pa.roleInProject
      });
    }
  });
  
  return assignedProjects;
}

export async function assignUserToProject(
  userId: string, 
  projectId: string, 
  roleInProject: 'manager' | 'analyst', 
  assignedBy?: string
): Promise<void> {
  const existingIndex = db.assignments.findIndex(a => a.userId === userId && a.projectId === projectId);
  
  if (existingIndex !== -1) {
    db.assignments[existingIndex] = {
      ...db.assignments[existingIndex],
      roleInProject,
      assignedBy,
      assignedAt: new Date().toISOString()
    };
  } else {
    const newAssignment: ProjectAssignment = {
      userId,
      projectId,
      roleInProject,
      assignedBy,
      assignedAt: new Date().toISOString()
    };
    db.assignments.push(newAssignment);
  }

  // Cập nhật mảng dự án của user phụ để tương thích ngược
  const userObj = db.users.find(u => u.id === userId);
  if (userObj) {
    const uWithProj = userObj as any;
    if (!uWithProj.projects) uWithProj.projects = [];
    if (!uWithProj.projects.includes(projectId)) {
      uWithProj.projects.push(projectId);
    }
  }
}

export async function removeUserFromProject(userId: string, projectId: string): Promise<void> {
  const index = db.assignments.findIndex(a => a.userId === userId && a.projectId === projectId);
  if (index !== -1) {
    db.assignments.splice(index, 1);
  }

  // Gỡ khỏi mảng user phụ để tương thích ngược
  const userObj = db.users.find(u => u.id === userId);
  if (userObj) {
    const uWithProj = userObj as any;
    if (uWithProj.projects) {
      uWithProj.projects = uWithProj.projects.filter((pid: string) => pid !== projectId);
    }
  }
}
