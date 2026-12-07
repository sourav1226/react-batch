
import api from './axiosInstance';

// 1. Get all roles
export const getRoles = () => {
  return api.get('/admin/roles');
};

// 2. Get available permission options
export const getPermissionOptions = () => {
  return api.get('/admin/roles/create');
};

// 3. Create a new role
export const createRole = (roleData) => {
  const formData = new URLSearchParams();

  formData.append('name', roleData.name);
  formData.append('slug', roleData.slug);
  formData.append('description', roleData.description || '');

  roleData.permissions.forEach((permissionId, index) => {
    formData.append(`permissions[${index}]`, permissionId);
  });

  return api.post('/admin/roles', formData.toString(), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
};

// 4. Fetch individual role details
export const getRoleById = (roleId) => {
  return api.get(`/admin/roles/${roleId}/edit`);
};

// 5. Update role
export const updateRole = (roleId, roleData) => {
  const formData = new URLSearchParams();

  formData.append('name', roleData.name);
  formData.append('slug', roleData.slug);
  formData.append('description', roleData.description || '');

  roleData.permissions.forEach((permissionId, index) => {
    formData.append(`permissions[${index}]`, permissionId);
  });

  return api.put(
    `/admin/roles/${roleId}`,
    formData.toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );
};

// 6. Delete role
export const deleteRole = (roleId) => {
  return api.delete(`/admin/roles/${roleId}`);
};

// 7. Get role assignments
export const getRoleAssignments = () => {
  return api.get('/admin/roles/assign');
};

export const assignRoles = (adminId, roleIds) => {
  const formData = new URLSearchParams();

  formData.append('admin_id', adminId);

  roleIds.forEach((roleId, index) => {
    formData.append(`roles[${index}]`, roleId);
  });

  return api.post(
    '/admin/roles/assign',
    formData.toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );
};
