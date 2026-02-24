import { ThreeDots } from "react-loader-spinner";
import { FETCH_STATUS } from "../../constants/fetchConstraints";
import "./FetchState.css";

function FetchState({ status, error, pendingText = "Loading..." }) {
  if (status === FETCH_STATUS.PENDING) {
    return (
      <div className="fetch-state-box fetch-state-pending">
        <ThreeDots
          visible
          height={42}
          width={42}
          color="#2f5fa7"
          radius="8"
          ariaLabel="three-dots-loading"
        />
        <p>{pendingText}</p>
      </div>
    );
  }

  if (status === FETCH_STATUS.FAILURE) {
    return (
      <div className="fetch-state-box fetch-state-error">
        <p>{error || "Something went wrong while fetching data."}</p>
      </div>
    );
  }

  return null;
}

export default FetchState;
