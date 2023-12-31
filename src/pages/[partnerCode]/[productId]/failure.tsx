import dynamic from "next/dynamic";
import React from "react";

function Failure() {
  const FailurePage = dynamic(
    () => import("../../../components/Store/FailurePage"),
    {
      suspense: true,
    }
  );
  return (
    <div>
      <FailurePage />
    </div>
  );
}

export default Failure;
