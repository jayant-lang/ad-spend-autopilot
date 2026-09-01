import enum
from typing import List, Set


class Role(str, enum.Enum):
    OWNER = "OWNER"
    ADMIN = "ADMIN"
    MARKETING_MANAGER = "MARKETING_MANAGER"
    ANALYST = "ANALYST"
    VIEWER = "VIEWER"


class Permission(str, enum.Enum):
    # Campaign permissions
    CAMPAIGN_VIEW = "campaign:view"
    CAMPAIGN_CREATE = "campaign:create"
    CAMPAIGN_UPDATE = "campaign:update"
    CAMPAIGN_DELETE = "campaign:delete"
    CAMPAIGN_IMPORT = "campaign:import"

    # Optimization & Approvals
    RECOMMENDATION_VIEW = "recommendation:view"
    RECOMMENDATION_GENERATE = "recommendation:generate"
    APPROVAL_VIEW = "approval:view"
    APPROVAL_EXECUTE = "approval:execute"  # Approve/Reject/Edit

    # Autonomous Budget Execution
    ACTION_VIEW = "action:view"
    ACTION_EXECUTE = "action:execute"

    # Rules & Policy
    RULE_VIEW = "rule:view"
    RULE_MANAGE = "rule:manage"
    KILL_SWITCH_TOGGLE = "kill_switch:toggle"

    # Creative & Brand Safety
    CREATIVE_VIEW = "creative:view"
    CREATIVE_GENERATE = "creative:generate"
    BRAND_SAFETY_AUDIT = "brand_safety:audit"

    # Reports & Memory
    REPORT_VIEW = "report:view"
    REPORT_GENERATE = "report:generate"
    MEMORY_VIEW = "memory:view"
    AUDIT_VIEW = "audit:view"

    # Admin & Org
    ORG_SETTINGS = "org:settings"
    USER_MANAGE = "user:manage"


# Role to Permissions mapping matrix
ROLE_PERMISSIONS: dict[str, Set[str]] = {
    Role.OWNER.value: {p.value for p in Permission},
    Role.ADMIN.value: {
        p.value for p in Permission if p != Permission.ORG_SETTINGS
    } | {Permission.ORG_SETTINGS.value},
    Role.MARKETING_MANAGER.value: {
        Permission.CAMPAIGN_VIEW.value,
        Permission.CAMPAIGN_CREATE.value,
        Permission.CAMPAIGN_UPDATE.value,
        Permission.CAMPAIGN_IMPORT.value,
        Permission.RECOMMENDATION_VIEW.value,
        Permission.RECOMMENDATION_GENERATE.value,
        Permission.APPROVAL_VIEW.value,
        Permission.APPROVAL_EXECUTE.value,
        Permission.ACTION_VIEW.value,
        Permission.ACTION_EXECUTE.value,
        Permission.RULE_VIEW.value,
        Permission.RULE_MANAGE.value,
        Permission.KILL_SWITCH_TOGGLE.value,
        Permission.CREATIVE_VIEW.value,
        Permission.CREATIVE_GENERATE.value,
        Permission.BRAND_SAFETY_AUDIT.value,
        Permission.REPORT_VIEW.value,
        Permission.REPORT_GENERATE.value,
        Permission.MEMORY_VIEW.value,
        Permission.AUDIT_VIEW.value,
    },
    Role.ANALYST.value: {
        Permission.CAMPAIGN_VIEW.value,
        Permission.RECOMMENDATION_VIEW.value,
        Permission.RECOMMENDATION_GENERATE.value,
        Permission.APPROVAL_VIEW.value,
        Permission.ACTION_VIEW.value,
        Permission.RULE_VIEW.value,
        Permission.CREATIVE_VIEW.value,
        Permission.CREATIVE_GENERATE.value,
        Permission.REPORT_VIEW.value,
        Permission.REPORT_GENERATE.value,
        Permission.MEMORY_VIEW.value,
        Permission.AUDIT_VIEW.value,
    },
    Role.VIEWER.value: {
        Permission.CAMPAIGN_VIEW.value,
        Permission.RECOMMENDATION_VIEW.value,
        Permission.APPROVAL_VIEW.value,
        Permission.ACTION_VIEW.value,
        Permission.RULE_VIEW.value,
        Permission.CREATIVE_VIEW.value,
        Permission.REPORT_VIEW.value,
        Permission.MEMORY_VIEW.value,
    },
}


def has_permission(user_role: str, permission: Permission) -> bool:
    """Check whether a user role possesses a specific permission."""
    perms = ROLE_PERMISSIONS.get(user_role.upper(), set())
    return permission.value in perms
