
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import {
  getRoles,
  getPermissionOptions,
  createRole,
  getRoleById,
  updateRole,
  deleteRole,
  getRoleAssignments,
  assignRoles
} from '../api/rolesApi';

function RolesPermissions() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [permissions, setPermissions] = useState({
  manage: [],
  view: []
});

const [formData, setFormData] = useState({
  name: '',
  slug: '',
  description: '',
  permissions: []
});
const [showEditModal, setShowEditModal] = useState(false);
const [editingRoleId, setEditingRoleId] = useState(null);
const [admins, setAdmins] = useState([]);
const [roleAdmins, setRoleAdmins] = useState({});
const [showAssignModal, setShowAssignModal] = useState(false);

const [selectedAdmin, setSelectedAdmin] = useState('');
const [selectedRoles, setSelectedRoles] = useState([]);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getRoles();

      setRoles(response.data?.roles || []);
    } catch (err) {
      console.error('Error fetching roles:', err);
      setError(
        err.response?.data?.message || 'Failed to fetch roles.'
      );
    } finally {
      setLoading(false);
    }
  };
  const fetchPermissions = async () => {
  try {
    const response = await getPermissionOptions();

    setPermissions({
      manage: response.data?.permissions?.manage || [],
      view: response.data?.permissions?.view || []
    });

  } catch (err) {
    console.error('Error fetching permissions:', err);
  }
};
const fetchRoleAssignments = async () => {
  try {
    const response = await getRoleAssignments();

    const data = response.data;

    const adminsList = Object.values(data?.allAdmins || {})
      .filter((admin) => !admin.deleted_at);

    setAdmins(adminsList);
    setRoleAdmins(data?.roleAdmins || {});

  } catch (err) {
    console.error('Error fetching role assignments:', err);
  }
};
const handleInputChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value
  }));
};

const handlePermissionChange = (permissionId) => {
  setFormData((prev) => ({
    ...prev,
    permissions: prev.permissions.includes(permissionId)
      ? prev.permissions.filter((id) => id !== permissionId)
      : [...prev.permissions, permissionId]
  }));
};
const handleCreateRole = async (e) => {
  e.preventDefault();

  try {
    await createRole(formData);

    alert('Role created successfully!');

    setShowCreateModal(false);

    setFormData({
      name: '',
      slug: '',
      description: '',
      permissions: []
    });

    fetchRoles();

  } catch (err) {
    console.error('Error creating role:', err);

    alert(
      err.response?.data?.message || 'Failed to create role.'
    );
  }
};
const handleEditRole = async (roleId) => {
  try {
    const response = await getRoleById(roleId);

    const role = response.data?.role;

    if (!role) {
      alert('Role details not found.');
      return;
    }

    setEditingRoleId(roleId);

    setFormData({
      name: role.name || '',
      slug: role.slug || '',
      description: role.description || '',
      permissions: role.permissions?.map(
        (permission) => Number(permission.id)
      ) || []
    });

    setShowEditModal(true);

  } catch (err) {
    console.error('Error fetching role details:', err);
    alert(err.response?.data?.message || 'Failed to fetch role details.');
  }
};
const handleDeleteRole = async (roleId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this role?'
  );

  if (!confirmDelete) {
    return;
  }

  try {
    await deleteRole(roleId);

    alert('Role deleted successfully!');

    fetchRoles();

  } catch (err) {
    console.error('Error deleting role:', err);

    alert(
      err.response?.data?.message || 'Failed to delete role.'
    );
  }
};
const handleAdminChange = (e) => {
  const adminId = e.target.value;

  setSelectedAdmin(adminId);

  const assignedRoleIds = Object.entries(roleAdmins)
    .filter(([roleId, adminIds]) =>
      adminIds.map(String).includes(String(adminId))
    )
    .map(([roleId]) => Number(roleId));

  setSelectedRoles(assignedRoleIds);
};

const handleAssignRoleChange = (roleId) => {
  setSelectedRoles((prev) =>
    prev.includes(roleId)
      ? prev.filter((id) => id !== roleId)
      : [...prev, roleId]
  );
};
const handleAssignRoles = async (e) => {
  e.preventDefault();

  if (!selectedAdmin) {
    alert('Please select an administrator.');
    return;
  }

  try {
    await assignRoles(selectedAdmin, selectedRoles);

    alert('Roles assigned successfully!');

    setShowAssignModal(false);
    setSelectedAdmin('');
    setSelectedRoles([]);

    fetchRoleAssignments();

  } catch (err) {
    console.error('Error assigning roles:', err);
    alert(err.response?.data?.message || 'Failed to assign roles.');
  }
};

  useEffect(() => {
  fetchRoles();
  fetchPermissions();
  fetchRoleAssignments();
}, []);

  return (
    <div className="container-fluid">
      <div className="row">

        <Sidebar />

        <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">

          <Header title="Roles & Permissions" />

          <div className="content-wrapper">

            <div className="card shadow-sm border-0"
              style={{ borderRadius: '12px' }}>

              <div className="card-header bg-white px-4 py-3 d-flex justify-content-between align-items-center">

                <h6 className="m-0 fw-bold">
                  <i className="bi bi-shield-lock me-2 text-primary"></i>
                  Admin Roles
                </h6>

                <div className="d-flex gap-2">
  <button
    className="btn btn-outline-primary"
    onClick={() => {
      setSelectedAdmin('');
      setSelectedRoles([]);
      setShowAssignModal(true);
    }}
  >
    <i className="bi bi-person-check me-1"></i>
    Assign Roles
  </button>

  <button
    className="btn btn-primary"
    onClick={() => setShowCreateModal(true)}
  >
    <i className="bi bi-plus-lg me-1"></i>
    Create Role
  </button>
</div>

              </div>

              <div className="card-body">

                {loading && (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-2">
                      Loading roles...
                    </p>
                  </div>
                )}

                {!loading && error && (
                  <div className="alert alert-danger">
                    {error}
                    <button
                      className="btn btn-sm btn-outline-danger ms-2"
                      onClick={fetchRoles}
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!loading && !error && (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">

                      <thead className="table-light">
                        <tr>
                          <th>ID</th>
                          <th>Role Name</th>
                          <th>User Type</th>
                          <th>Permissions</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {roles.length > 0 ? (
                          roles.map((role) => (
                            <tr key={role.id}>
                              <td>{role.id}</td>

                              <td className="fw-semibold">
                                {role.name}
                              </td>

                              <td>
                                {role.user_type || 'N/A'}
                              </td>

                              <td>
                                <span className="badge bg-primary">
                                  {role.permissions?.length || 0}
                                </span>
                              </td>

                              <td>
                                <button
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={() => handleEditRole(role.id)}
                                    title="Edit Role"
                                >
                                    <i className="bi bi-pencil"></i>
                                </button>

                                      <button
                                          className="btn btn-sm btn-outline-danger"
                                          onClick={() => handleDeleteRole(role.id)}
                                          title="Delete Role"
                                      >
                                          <i className="bi bi-trash"></i>
                                      </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="5" className="text-center py-4 text-muted">
                              No roles found.
                            </td>
                          </tr>
                        )}
                      </tbody>

                    </table>
                  </div>
                )}

              </div>
            </div>
          </div>

        </div>
      </div>
      {showCreateModal && (
  <div
    className="modal show d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered">
      <div className="modal-content">

        <form onSubmit={handleCreateRole}>

          <div className="modal-header">
            <h5 className="modal-title">Create New Role</h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => setShowCreateModal(false)}
            />
          </div>

          <div className="modal-body">

            <div className="mb-3">
              <label className="form-label">Role Name</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter role name"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Slug</label>
              <input
                type="text"
                className="form-control"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="e.g. content-manager"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter role description"
                rows="3"
              />
            </div>

            <hr />

            <h6 className="fw-bold mb-3">Manage Permissions</h6>

            {permissions.manage.map((permission) => (
              <div className="form-check mb-2" key={permission.id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`permission-${permission.id}`}
                  checked={formData.permissions.includes(permission.id)}
                  onChange={() => handlePermissionChange(permission.id)}
                />
                <label
                  className="form-check-label"
                  htmlFor={`permission-${permission.id}`}
                >
                  {permission.name}
                </label>
              </div>
            ))}

            <h6 className="fw-bold mt-4 mb-3">View Permissions</h6>

            {permissions.view.map((permission) => (
              <div className="form-check mb-2" key={permission.id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`permission-${permission.id}`}
                  checked={formData.permissions.includes(permission.id)}
                  onChange={() => handlePermissionChange(permission.id)}
                />
                <label
                  className="form-check-label"
                  htmlFor={`permission-${permission.id}`}
                >
                  {permission.name}
                </label>
              </div>
            ))}

          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </button>

            <button type="submit" className="btn btn-primary">
              Create Role
            </button>
          </div>

        </form>
      </div>
    </div>
  </div>
)}
{showEditModal && (
  <div
    className="modal show d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered">
      <div className="modal-content">

        <form onSubmit={async (e) => {
          e.preventDefault();

          try {
            await updateRole(editingRoleId, formData);

            alert('Role updated successfully!');

            setShowEditModal(false);

            setFormData({
              name: '',
              slug: '',
              description: '',
              permissions: []
            });

            fetchRoles();

          } catch (err) {
            console.error('Error updating role:', err);
            alert(err.response?.data?.message || 'Failed to update role.');
          }
        }}>

          <div className="modal-header">
            <h5 className="modal-title">Edit Role</h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => setShowEditModal(false)}
            />
          </div>

          <div className="modal-body">

            <div className="mb-3">
              <label className="form-label">Role Name</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Slug</label>
              <input
                type="text"
                className="form-control"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
              />
            </div>

            <hr />

            <h6 className="fw-bold mb-3">Manage Permissions</h6>

            {permissions.manage.map((permission) => (
              <div className="form-check mb-2" key={permission.id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`edit-permission-${permission.id}`}
                  checked={formData.permissions.includes(Number(permission.id))}
                  onChange={() => handlePermissionChange(Number(permission.id))}
                />
                <label
                  className="form-check-label"
                  htmlFor={`edit-permission-${permission.id}`}
                >
                  {permission.name}
                </label>
              </div>
            ))}

            <h6 className="fw-bold mt-4 mb-3">View Permissions</h6>

            {permissions.view.map((permission) => (
              <div className="form-check mb-2" key={permission.id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`edit-permission-${permission.id}`}
                  checked={formData.permissions.includes(Number(permission.id))}
                  onChange={() => handlePermissionChange(Number(permission.id))}
                />
                <label
                  className="form-check-label"
                  htmlFor={`edit-permission-${permission.id}`}
                >
                  {permission.name}
                </label>
              </div>
            ))}

          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </button>

            <button type="submit" className="btn btn-primary">
              Update Role
            </button>
          </div>

        </form>
      </div>
    </div>
  </div>
)}
{showAssignModal && (
  <div
    className="modal show d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered">
      <div className="modal-content">

        <form onSubmit={handleAssignRoles}>

          <div className="modal-header">
            <h5 className="modal-title">Assign Roles to Admin</h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => setShowAssignModal(false)}
            />
          </div>

          <div className="modal-body">

            <div className="mb-4">
              <label className="form-label fw-semibold">
                Select Administrator
              </label>

              <select
                className="form-select"
                value={selectedAdmin}
                onChange={handleAdminChange}
                required
              >
                <option value="">Choose Administrator</option>

                {admins.map((admin) => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name} (ID: {admin.id})
                  </option>
                ))}
              </select>
            </div>

            <hr />

            <h6 className="fw-bold mb-3">Available Roles</h6>

            {Object.values(roles).length > 0 ? (
              Object.values(roles).map((role) => (
                <div className="form-check mb-3" key={role.id}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`assign-role-${role.id}`}
                    checked={selectedRoles.includes(Number(role.id))}
                    onChange={() => handleAssignRoleChange(Number(role.id))}
                  />

                  <label
                    className="form-check-label"
                    htmlFor={`assign-role-${role.id}`}
                  >
                    <strong>{role.name}</strong>

                    {role.description && (
                      <div className="text-muted small">
                        {role.description}
                      </div>
                    )}
                  </label>
                </div>
              ))
            ) : (
              <p className="text-muted">No roles available.</p>
            )}

          </div>

          <div className="modal-footer">

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowAssignModal(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!selectedAdmin}
            >
              Save Assignments
            </button>

          </div>

        </form>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default RolesPermissions;
