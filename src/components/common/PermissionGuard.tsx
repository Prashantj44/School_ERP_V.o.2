import React from 'react';
import { Permission } from '../../types/rbac';
import { usePermission } from '../../hooks/usePermission';

interface PermissionGuardProps {
  permission?: Permission | string;
  permissions?: (Permission | string)[];
  requireAll?: boolean;
  viewId?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  permissions,
  requireAll = false,
  viewId,
  fallback = null,
  children,
}) => {
  const { hasPermission, canAccessView } = usePermission();

  if (viewId && !canAccessView(viewId)) {
    return <>{fallback}</>;
  }

  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  if (permissions && permissions.length > 0) {
    if (requireAll) {
      const allPassed = permissions.every((p) => hasPermission(p));
      if (!allPassed) return <>{fallback}</>;
    } else {
      const anyPassed = permissions.some((p) => hasPermission(p));
      if (!anyPassed) return <>{fallback}</>;
    }
  }

  return <>{children}</>;
};
