import { Row, Col } from "antd";
import { ContentBlockProps } from "../types";
import { Fade } from "react-awesome-reveal";
import {
  LeftContentSection,
  Content,
  ContentWrapper,
  ServiceWrapper,
  MinTitle,
  MinPara,
} from "./styles";
import { SvgIcon } from "../../SvgIcon";

const LeftContentBlock = ({
  icon,
  title,
  content,
  section,
  id,
}: ContentBlockProps) => {
  return (
    <LeftContentSection>
      <Fade direction="left">
        <Row justify="space-between" align="middle" id={id}>
          {/* <Col lg={11} md={11} sm={12} xs={24}>
            <SvgIcon src={icon} width="100%" height="100%" />
          </Col> */}
          <Col span={24}>
            <Row justify={"end"}>
              <Col>
                <ContentWrapper>
                  <h6 style={{ textAlign: "right" }}>{title}</h6>
                  <Content style={{ textAlign: "right" }}>{content}</Content>
                </ContentWrapper>
              </Col>
            </Row>
            <ServiceWrapper>
              <Row justify="space-between">
                {typeof section === "object" &&
                  section.map((item: any, id: number) => {
                    return (
                      <Col key={id} span={7}>
                        <Row justify={"center"}>
                          <Col>
                            <SvgIcon
                              src={item.icon}
                              width="250px"
                              height="250px"
                            />
                          </Col>
                        </Row>
                        <MinTitle
                          style={{
                            textAlign: "center",
                          }}
                        >
                          {item.title}
                        </MinTitle>
                        <MinPara>{item.content}</MinPara>
                      </Col>
                    );
                  })}
              </Row>
            </ServiceWrapper>
          </Col>
        </Row>
      </Fade>
    </LeftContentSection>
  );
};

export default LeftContentBlock;
