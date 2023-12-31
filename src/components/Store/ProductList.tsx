"use client";
import { Card, Col, Empty, Image, Input, Row } from "antd";
import React, { useEffect, useState } from "react";
import { StoreProduct } from "../ProductPage";
import Link from "next/link";

interface ProductListProps {
  products: StoreProduct[];
}
function ProductList({ products }: ProductListProps) {
  const [toSearch, setToSearch] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<StoreProduct[]>(
    products || []
  );

  const handleSearch = (e: string) => {
    setToSearch(e);
  };

  useEffect(() => {
    let timeout: any;
    if (toSearch) {
      timeout = setTimeout(() => {
        const filtered = [...products].filter((share: StoreProduct) => {
          const splittedTitle = share.title || "";
          return (
            splittedTitle.toLowerCase().replace(/ /g, "").includes(toSearch) ||
            splittedTitle.toLowerCase().includes(toSearch)
          );
        });
        setFilteredProducts(filtered);
      }, 100);
    } else {
      setFilteredProducts(products);
    }
    return () => {
      timeout && clearTimeout(timeout);
    };
  }, [products, toSearch]);
  return (
    <div>
      <Row justify={"center"}>
        <Col md={18} lg={14} xs={24}>
          <Card
            title={
              <Input
                placeholder="Search Products"
                value={toSearch}
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
              />
            }
          >
            <Row>
              {filteredProducts.length === 0 ? <Empty /> : null}
              {filteredProducts.map((product) => (
                <Col key={product.id} span={6}>
                  <Link prefetch href={`/${product.partnerCode}/${product.id}`}>
                    <Card
                      cover={
                        <Image
                          preview={false}
                          alt={product.title}
                          src={product.coverImage}
                          style={{ height: "auto", width: "100%" }}
                        />
                      }
                      bordered
                    >
                      <Card.Meta
                        title={product.title}
                        description={product.collection}
                      />
                    </Card>
                  </Link>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default ProductList;
