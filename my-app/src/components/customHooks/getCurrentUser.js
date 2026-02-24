import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { FETCH_STATUS } from "../../constants/fetchConstraints";
import { authService } from "../../services/authService";
import {
  clearCredentials,
  setAuthError,
  setAuthFetchStatus,
  setCredentials,
} from "../../../redux/slices/authSlice";

const useGetCurrentUser = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchCurrentUser = async () => {
      dispatch(setAuthFetchStatus(FETCH_STATUS.PENDING));
      dispatch(setAuthError(""));

      try {
        const response = await authService.getProfile();
        dispatch(setCredentials(response.user));
      } catch (error) {
        dispatch(clearCredentials());
        dispatch(setAuthError(error?.message || ""));
      } finally {
        dispatch(setAuthFetchStatus(FETCH_STATUS.SUCCESS));
      }
    };

    fetchCurrentUser();
  }, [dispatch]);
};

export default useGetCurrentUser;
