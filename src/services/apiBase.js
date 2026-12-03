import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout, setUser } from "./userSlice";
import { showToast } from "../components/common/Toast";


const createBaseQueryWithAuth = (baseUrl) => {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = getState()?.user?.token;
      const companyId = getState()?.user?.currentCompany?.id;

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      if (companyId) {
        headers.set("x-company-id", companyId);
      }

      return headers;
    },
  });
return async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);
    if (result.error && result.error.status === 401) {
      const errorData = result.error.data;
      console.log('Token expiration detected:', errorData);

      try {
        const refreshResult = await baseQuery({
            url: "/auth/refresh",
            method: "POST",
            credentials: "include"
        }, api, extraOptions);

        if (refreshResult.data && refreshResult.data.success) {
            const newAccessToken = refreshResult.data.data.accessToken;
            const user = api.getState().user.user;
            
            if (user) {
                api.dispatch(setUser({ user, token: newAccessToken }));
                
                result = await baseQuery(args, api, extraOptions);
                return result;
            }
        }
      } catch (refreshError) {
          console.log("Refresh failed", refreshError);
      }
      
      console.log('Logging out due to token expiration');
      showToast("Session expired. Please login again.", { type: "warning" });
      api.dispatch(logout());

      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('companyId');

      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return result;
    }

    // Handle other error statuses
    if (result.error) {
      const errorData = result.error.data;
      const status = result.error.status;
      
      // Don't show toast for 404 errors (they might be expected)
      if (status !== 404) {
        const message = errorData?.message || errorData?.error || 
                       `Request failed with status ${status}`;
        showToast(message, { type: "error" });
      }
    }

    return result;
  };
};
export { createBaseQueryWithAuth };
