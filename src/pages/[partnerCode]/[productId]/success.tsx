// import { Button, Result } from "antd";
// import { useSearchParams } from "next/navigation";
// import { useRouter } from "next/router";
import React from "react";
// import SuccessPage from "../../../components/Container/ContactForm/Success";
import dynamic from "next/dynamic";

export default function Success() {
  // const params = useSearchParams();
  // const router = useRouter();
  const SuccessPage = dynamic(
    () => import("../../../components/Store/SuccessPage"),
    {
      suspense: true,
    }
  );
  return (
    <div>
      {/* <Result
        status="success"
        title="Successfully Received Your Order!"
        subTitle={`Order number: ${
          params.get("orderId") || ""
        } Cloud server configuration takes 1-5 minutes, please wait. Somone will get in touch with you!`}
        extra={[
          <div key="Home">
            <Button
              type="primary"
              size="large"
              shape="round"
              target="_blank"
              rel={"noopener"}
              onClick={() => router.push("/")}
            >
              HOME
            </Button>
          </div>,
        ]}
      /> */}
      <SuccessPage />
    </div>
  );
}
