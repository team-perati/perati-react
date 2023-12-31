import React, { useEffect, useState } from "react";

function Order() {
  const [DynamicComponent, setDynamicComponent] = useState<any>(null);

  const loadDynamicComponent = async () => {
    // Dynamic import - loading the component asynchronously
    const dynamicComponent = await import("../../../components/OrderPage");
    setDynamicComponent(() => dynamicComponent.default);
  };
  useEffect(() => {
    loadDynamicComponent();
  }, []);
  return <div>{DynamicComponent && <DynamicComponent />}</div>;
}

export default Order;
