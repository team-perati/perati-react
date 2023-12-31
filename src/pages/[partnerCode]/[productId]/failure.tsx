import { Button, Result } from "antd";
import { useRouter } from "next/router";
import React from "react";

function Failure() {
  const navigate = useRouter();
  return (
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
            onClick={() => navigate.push("/")}
          >
            HOME
          </Button>
        </div>,
      ]}
    />
  );
}

export default Failure;
