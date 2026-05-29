from fastapi import HTTPException, status


def check_if_user_is_permitted(payload: dict, model: str, action: str):
    user_permissions = payload.get("permissions")
    if not user_permissions:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="No Permissions found"
        )

    for permission in user_permissions:
        if permission["field"] == model:
            if permission.get(action):
                return True
            else:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="permission not allowed",
                )
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=f"No permissions found for the '{model}' model",
    )


def check_user_global_settings(payload: dict):
    role_play = payload.get("role_play")
    if not role_play:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="No Permissions found"
        )
    if not role_play.get("global_settings"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission not allowed"
        )
    return True


def check_user_manage_accounts(payload: dict):
    role_play = payload.get("role_play")
    if not role_play:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="No Permissions found"
        )
    if not role_play.get("manage_accounts"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission not allowed"
        )
    return True


def check_user_is_permitted_to_approve_or_release(payload: dict):
    role_play = payload.get("role_play")
    if role_play.get("approvals") or role_play.get("release"):
        return True
    return False


def check_user_approval_or_release_permission(payload: dict):
    role_play = payload.get("role_play")
    if not role_play:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="No Permissions found"
        )
    if not role_play.get("approvals"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission not allowed"
        )
    return True
