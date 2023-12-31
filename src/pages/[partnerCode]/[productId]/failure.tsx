import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";

function Failure() {
  const [DynamicComponent, setDynamicComponent] = useState<any>(null);

  const loadDynamicComponent = async () => {
    // Dynamic import - loading the component asynchronously
    const dynamicComponent = await import(
      "../../../components/Store/FailurePage"
    );
    setDynamicComponent(() => dynamicComponent.default);
  };
  useEffect(() => {
    loadDynamicComponent();
  }, []);
  return <div>{DynamicComponent && <DynamicComponent />}</div>;
}

export default Failure;
