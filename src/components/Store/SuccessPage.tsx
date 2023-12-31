import { Button, Result } from "antd";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import React from "react";

function SuccessPage() {
  const params = useSearchParams();
  const router = useRouter();
  return (
    <div>
      <Result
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
              onClick={() => router.push(`/${params.get("partnerCode") || ""}`)}
            >
              HOME
            </Button>
          </div>,
        ]}
      />
    </div>
  );
}

export default SuccessPage;
