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
        status="error"
        title="Oops something went wrong!"
        subTitle={`Please wait, Somone will get in touch with you. You can also click the help button at the lower right of the page.`}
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
