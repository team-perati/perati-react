// import { Button, Result } from "antd";
// import { useSearchParams } from "next/navigation";
// import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
// import SuccessPage from "../../../components/Container/ContactForm/Success";
import dynamic from "next/dynamic";

export default function Success() {
  const [DynamicComponent, setDynamicComponent] = useState<any>(null);

  const loadDynamicComponent = async () => {
    // Dynamic import - loading the component asynchronously
    const dynamicComponent = await import(
      "../../../components/Store/SuccessPage"
    );
    setDynamicComponent(() => dynamicComponent.default);
  };
  useEffect(() => {
    loadDynamicComponent();
  }, []);
  return <div>{DynamicComponent && <DynamicComponent />}</div>;
}
