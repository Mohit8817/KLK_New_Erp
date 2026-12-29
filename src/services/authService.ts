export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '');
export const API_ROOT_URL = API_BASE_URL.replace(/\/api\/?$/i, '').replace(/\/+$/, '');
const RAW_V_PORTAL = String(import.meta.env.VITE_V_PORTAL_API ?? '').trim().replace(/\/+$/, '');
const hasVPortalApiPath = (() => {
  if (!RAW_V_PORTAL) return false;
  try {
    const p = new URL(RAW_V_PORTAL).pathname;
    return p === '/api' || p.startsWith('/api/');
  } catch {
    return /\/api(\/|$)/i.test(RAW_V_PORTAL);
  }
})();
export const V_PORTAL_API_BASE_URL = !RAW_V_PORTAL
  ? ''
  : hasVPortalApiPath
  ? RAW_V_PORTAL
  : `${RAW_V_PORTAL}/api`;

export interface UserSession {
  id?: number | string;
  name?: string;
  email?: string;

  company_id?: string | number | null;

  vendor_id?: string;

  role: 'user' | 'vendor' | string;

  token?: string;

  loginTime: string;

  rawResponse?: any;

  [key: string]: any;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: any;
  data?: any;
  errors?: Record<string, string[]>;
}


export function getUserAvatarUrl(user: UserSession | null | undefined): string {
  if (!user) return '';
  const root = API_BASE_URL.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  const rawUser =
    user.rawResponse?.user ||
    user.rawResponse?.vendor ||
    user.rawResponse?.data?.user ||
    {};
  const candidates = [
    user.image_url,
    rawUser?.image_url,
    user.profile_photo_url,
    rawUser?.profile_photo_url,
    user.profile_photo,
    rawUser?.profile_photo,
    user.image,
    rawUser?.image,
  ];
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const clean = raw.trim().replace(/\\\//g, '/').replace(/\\/g, '/');
    if (!clean || clean.toLowerCase() === 'null') continue;
    if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
      return clean;
    }
    const norm = clean.replace(/^\/+/, '');
    if (norm.startsWith('uploads/') || norm.startsWith('storage/')) {
      return `${root}/${norm}`;
    }
    return `${root}/uploads/employee/${norm}`;
  }
  return '';
}

class AuthService {
  /**
   * Helper to perform JSON requests with proper headers
   */
  private async request(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<any> {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    // Attach active Bearer token if present (skip synthetic client-side fallback tokens)
    const token = this.getToken();

    if (token && !headers['Authorization']) {
      const isSyntheticDummy =
        token.startsWith('klk_user_session_token_') ||
        token.startsWith('klk_vendor_session_token_');
      if (!isSyntheticDummy) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(url, {
        credentials: 'include',
        ...options,
        headers,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        let errorMessage = 'Request failed';

        if (data) {
          if (data.message) {
            errorMessage = data.message;
          } else if (data.error) {
            errorMessage =
              typeof data.error === 'string'
                ? data.error
                : JSON.stringify(data.error);
          } else if (data.errors) {
            const firstKey = Object.keys(data.errors)[0];

            if (
              firstKey &&
              data.errors[firstKey]?.length
            ) {
              errorMessage = data.errors[firstKey][0];
            }
          }
        } else if (response.status === 401) {
          errorMessage = 'Unauthorized: Invalid credentials';
        } else if (response.status === 404) {
          errorMessage = 'API endpoint not found';
        } else if (response.status >= 500) {
          errorMessage =
            'Server error. Please try again later.';
        }

        const error = new Error(errorMessage) as any;

        error.status = response.status;
        error.data = data;

        throw error;
      }

      return data;
    } catch (err: any) {
      if (
        err.name === 'TypeError' &&
        err.message.includes('fetch')
      ) {
        throw new Error(
          'Network error: Unable to reach ERP server. Please verify your connection.'
        );
      }

      throw err;
    }
  }

  /**
   * POST API login (User Login)
   */
  async loginUser(
    email: string,
    password: string
  ): Promise<LoginResponse> {
    try {
      const result = await this.request('/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const token =
        result.token ||
        result.access_token ||
        result.data?.token ||
        result.data?.access_token ||
        `klk_user_session_token_${Date.now()}`;

      const userData =
        result.user ||
        result.data?.user ||
        result.data || {
          name: email.split('@')[0].toUpperCase(),
          email: email.trim(),
          role: 'user',
        };

  
      const session: UserSession = {
        ...userData,

        id: userData.id,
        name: userData.name || email.split('@')[0],
        email: userData.email || email.trim(),

        //  Explicitly preserve company_id and role/usertype
        company_id: userData.company_id ?? null,
        usertype: userData.usertype ?? userData.user_type ?? null,
        user_type: userData.user_type ?? userData.usertype ?? 'user',
        login_type: 'user',
        role_id: userData.role_id ?? userData.role ?? null,
        role: userData.role === '0' || userData.role === 0 ? '0' : (userData.role || 'user'),
        token,

        loginTime: new Date().toISOString(),

        rawResponse: result,
      };

      console.log(
        '[AUTH] Logged in company_id:',
        session.company_id
      );

      this.clearSession();
      this.saveSession(session);

      return {
        success: true,
        message:
          result.message || 'Login successful',
        token,
        user: session,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        message:
          error.message ||
          'Login failed. Please check your credentials.',
        errors: error.data?.errors,
      };
    }
  }

  /**
   * POST API vendor-login (Vendor Login)
   */
  async loginVendor(
    vendorId: string,
    password: string
  ): Promise<LoginResponse> {
    try {
      const vendorLoginUrl = V_PORTAL_API_BASE_URL
        ? `${V_PORTAL_API_BASE_URL}/vendor-login`
        : '/vendor-login';
      const result = await this.request(vendorLoginUrl, {
        method: 'POST',
        body: JSON.stringify({
          vendor_id: vendorId.trim(),
          password,
        }),
      });

      const token =
        result.token ||
        result.access_token ||
        result.data?.token ||
        result.data?.access_token ||
        `klk_vendor_session_token_${Date.now()}`;

      const vendorData =
        result.vendor ||
        result.user ||
        result.data?.vendor ||
        result.data?.user ||
        result.data || {
          name: `Vendor (${vendorId.trim()})`,
          vendor_id: vendorId.trim(),
          role: 'vendor',
        };

      const session: UserSession = {
        ...vendorData,

        name:
          vendorData.name ||
          `Vendor ${vendorId.trim()}`,

        vendor_id: vendorId.trim(),

        role: 'vendor',
        user_type: 'vendor',
        login_type: 'vendor',

        token,

        loginTime: new Date().toISOString(),

        rawResponse: result,
      };

      this.clearSession();
      this.saveSession(session);

      return {
        success: true,
        message:
          result.message ||
          'Vendor login successful',
        token,
        user: session,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        message:
          error.message ||
          'Vendor login failed. Please check your Vendor ID and password.',
        errors: error.data?.errors,
      };
    }
  }

  /**
   * POST API user/logout or vendor-logout
   */
  async logout(): Promise<{
    success: boolean;
    message: string;
  }> {
    const session = this.getSession();
    const isVendor =
      session?.role === 'vendor' ||
      !!session?.vendor_id ||
      (session?.user_type && String(session.user_type).toLowerCase() === 'vendor');

    try {
      // Choose primary logout endpoint based on role
      const endpoint = isVendor
        ? V_PORTAL_API_BASE_URL
          ? `${V_PORTAL_API_BASE_URL}/vendor-logout`
          : '/vendor-logout'
        : '/user/logout';

      await this.request(endpoint, {
        method: 'POST',
      }).catch(async (err: any) => {
        // If /user/logout returned 401 or 404, attempt fallback /logout silently
        if (!isVendor && (err?.status === 401 || err?.status === 404)) {
          await this.request('/logout', {
            method: 'POST',
          }).catch(() => {});
        }
      });
    } catch {
      // Ignore network or authorization errors - client cleanup will always succeed
    } finally {
      this.clearSession();
    }

    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  /**
   * Session Management
   */
  saveSession(
    session: UserSession,
    persistLocal: boolean = true
  ): void {
    try {
      const json = JSON.stringify(session);

      sessionStorage.setItem(
        'klk_user_session',
        json
      );

      if (session.rawResponse) {
        try {
          sessionStorage.setItem(
            'klk_raw_login_response',
            JSON.stringify(
              session.rawResponse
            )
          );
        } catch {
          // Ignore
        }
      }

      if (persistLocal) {
        localStorage.setItem(
          'klk_user_session',
          json
        );

        localStorage.setItem(
          'klk_auth_token',
          session.token || ''
        );

        if (session.rawResponse) {
          try {
            localStorage.setItem(
              'klk_raw_login_response',
              JSON.stringify(
                session.rawResponse
              )
            );
          } catch {
            // Ignore
          }
        }
      }
    } catch (e) {
      console.error(
        'Failed to save session:',
        e
      );
    }
  }

  getSession(): UserSession | null {
    try {
      const sessionStr =
        sessionStorage.getItem(
          'klk_user_session'
        ) ||
        localStorage.getItem(
          'klk_user_session'
        );

      if (sessionStr) {
        return JSON.parse(
          sessionStr
        );
      }
    } catch (e) {
      console.error(
        'Failed to parse session:',
        e
      );
    }

    return null;
  }

  getRawResponse(): any {
    try {
      const raw =
        sessionStorage.getItem(
          'klk_raw_login_response'
        ) ||
        localStorage.getItem(
          'klk_raw_login_response'
        );

      if (raw) {
        return JSON.parse(raw);
      }

      const session =
        this.getSession();

      return (
        session?.rawResponse ||
        null
      );
    } catch (e) {
      console.error(
        'Failed to parse raw response:',
        e
      );

      return null;
    }
  }

  getToken(): string | null {
    const session =
      this.getSession();

    return (
      session?.token ||
      localStorage.getItem(
        'klk_auth_token'
      ) ||
      null
    );
  }


  getCompanyId(): string | null {
    const session =
      this.getSession();

    const companyId =
      session?.company_id ??
      this.getRawResponse()?.user
        ?.company_id ??
      this.getRawResponse()?.data
        ?.user?.company_id;

    if (
      companyId === null ||
      companyId === undefined
    ) {
      return null;
    }

    const normalized =
      String(companyId).trim();

    return normalized
      ? normalized
      : null;
  }


    getUser(): UserSession | null {
    return this.getSession();
  }

  isAuthenticated(): boolean {
    const s = this.getSession();
    return Boolean(s && (s.token || s.id || s.email || s.vendor_id || s.name));
  }

  clearSession(): void {
    try {
      const keys = [
        'klk_user_session',
        'klk_raw_login_response',
        'klk_auth_token',
        'access_token',
        'token',
        'klk_vportal_permissions',
      ];
      for (const k of keys) {
        sessionStorage.removeItem(k);
        localStorage.removeItem(k);
      }
    } catch (e) {
      console.error(
        'Failed to clear session:',
        e
      );
    }
  }
}

export const authService =
  new AuthService();

export function getCurrentUser(): UserSession | null {
  return authService.getSession();
}

export function isVendorUser(
  user:
    | (Partial<Pick<UserSession, 'role' | 'vendor_id'>> & {
        user_type?: string | null;
        login_type?: string | null;
      })
    | null
    | undefined
): boolean {
  if (!user) return false;
  if (String(user.role ?? '').trim().toLowerCase() === 'vendor') return true;
  if (String(user.login_type ?? '').trim().toLowerCase() === 'vendor') return true;
  if (user.vendor_id !== undefined && user.vendor_id !== null) {
    const vid = String(user.vendor_id).trim();
    if (vid !== '' && vid !== '0') return true;
  }
  if (user.user_type && String(user.user_type).trim().toLowerCase() === 'vendor') {
    return true;
  }
  return false;
}

export function isVPortalPath(pathname: string): boolean {
  const clean = `/${pathname.replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return (
    clean === '/v' ||
    clean === '/v-dashboard' ||
    clean === '/v-portal' ||
    clean.startsWith('/v/') ||
    clean.startsWith('/v-')
  );
}

export default authService;