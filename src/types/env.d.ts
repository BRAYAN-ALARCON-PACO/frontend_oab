declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_API_URL?: string;
    NEXT_PUBLIC_APP_URL?: string;
    API_INTERNAL_URL?: string;
    BACKEND_INTERNAL_URL?: string;
    COOKIE_SECURE?: string;
    COOKIE_DOMAIN?: string;
    JWT_ACCESS_EXPIRES_IN?: string;
    JWT_REFRESH_EXPIRES_IN?: string;
  }
}