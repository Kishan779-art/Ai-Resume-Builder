from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
)
from app.db.session import get_db
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    RefreshTokenRequest,
    SignupRequest,
    TokenPair,
    UserResponse,
)
from app.services.auth_service import AuthService

router = APIRouter()


def build_auth_response(user) -> AuthResponse:
    return AuthResponse(
        user=UserResponse.model_validate(user),
        tokens=TokenPair(
            access_token=create_access_token(subject=str(user.id)),
            refresh_token=create_refresh_token(subject=str(user.id)),
            expires_in=settings.jwt_access_token_expire_minutes * 60,
        ),
    )


@router.post("/signup", response_model=AuthResponse, status_code=201)
def signup(payload: SignupRequest, db: Session = Depends(get_db)) -> AuthResponse:
    auth_service = AuthService(db)
    user = auth_service.create_user(payload)
    return build_auth_response(user)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> AuthResponse:
    auth_service = AuthService(db)
    user = auth_service.authenticate_user(payload)
    return build_auth_response(user)


@router.post("/refresh", response_model=TokenPair)
def refresh_tokens(
    payload: RefreshTokenRequest, db: Session = Depends(get_db)
) -> TokenPair:
    token_payload = decode_token(payload.refresh_token)
    if token_payload.type != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token required.",
        )

    auth_service = AuthService(db)
    user = auth_service.get_user_for_token(token_payload)
    return TokenPair(
        access_token=create_access_token(subject=str(user.id)),
        refresh_token=create_refresh_token(subject=str(user.id)),
        expires_in=settings.jwt_access_token_expire_minutes * 60,
    )


@router.get("/me", response_model=UserResponse)
def me(current_user=Depends(get_current_user)) -> UserResponse:
    return UserResponse.model_validate(current_user)


@router.get("/protected", response_model=dict[str, str])
def protected_route(current_user=Depends(get_current_user)) -> dict[str, str]:
    return {
        "message": f"Authenticated request for {current_user.email}.",
        "user_id": str(current_user.id),
    }
