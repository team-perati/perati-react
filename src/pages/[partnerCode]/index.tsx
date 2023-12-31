import { Row } from "antd";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { GetServerSideProps } from "next";
import firebase_app from "../../lib/firebase/config";
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from "firebase/firestore";

export const getServerSideProps = (async (context) => {
  // Fetch data from external API
  const { params } = context;
  if (!params) {
    return {
      props: {
        products: [],
      },
    };
  }
  const db = getFirestore(firebase_app);
  const ref = collection(db, "storeProducts");
  const q = query(
    ref,
    where("partnerCode", "==", params.partnerCode),
    where("isPublished", "==", true)
  );
  const docs = await getDocs(q);
  const docDatas = docs.docs.map((docSnap) => ({
    ...docSnap.data(),
    id: docSnap.id,
  }));
  return {
    props: {
      products: docDatas,
    },
  };
  //   return { props: { repo, productId: (params?.productId as string) || "" } };
}) satisfies GetServerSideProps<{ products: any }>;

function Index({ products }: any) {
  //   console.log(products);

  const [DynamicComponent, setDynamicComponent] = useState<any>(null);

  const loadDynamicComponent = async () => {
    // Dynamic import - loading the component asynchronously
    const dynamicComponent = await import("../../components/Store/ProductList");
    setDynamicComponent(() => dynamicComponent.default);
  };
  useEffect(() => {
    loadDynamicComponent();
  }, []);
  return (
    <div>
      <br />
      {DynamicComponent && <DynamicComponent products={products} />}
    </div>
  );
}

export default Index;
