import { Row, Col, Button, Input } from "antd";
import { Slide, Zoom } from "react-awesome-reveal";
import { ContactProps, ValidationTypeProps } from "./types";
import Block from "../Block";
import { ContactContainer, FormGroup, Span, ButtonContainer } from "./styles";
import { useForm } from "antd/es/form/Form";
import TextArea from "antd/es/input/TextArea";
import validate from "../../utils/validationRules";

const Contact = ({ title, content, id }: ContactProps) => {
  const { values, errors, handleChange } = useForm(validate as any) as any;

  const ValidationType = ({ type }: ValidationTypeProps) => {
    const ErrorMessage = errors ? errors[type] : null;
    return (
      <Zoom direction="left">
        <Span erros={errors ? errors[type] : null}>{ErrorMessage}</Span>
      </Zoom>
    );
  };
  // eslint-disable-next-line no-unused-vars
  const handleSubmit1 = (props: any) => {
    // eslint-disable-next-line no-console
    console.log(props);
  };
  return (
    <ContactContainer id={id}>
      <Row justify="space-between" align="middle">
        <Col lg={12} md={11} sm={24} xs={24}>
          <Slide direction="left">
            <Block title={title} content={content} />
          </Slide>
        </Col>
        <Col lg={12} md={12} sm={24} xs={24}>
          <Slide direction="right">
            <FormGroup
              autoComplete="off"
              action={"/contact-success"}
              onSubmit={handleSubmit1}
            >
              <Col span={24}>
                <Input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={values.name || ""}
                  onChange={handleChange}
                />
                <ValidationType type="name" />
              </Col>
              <Col span={24}>
                <Input
                  type="text"
                  name="email"
                  placeholder="Your Email"
                  value={values.email || ""}
                  onChange={handleChange}
                />
                <ValidationType type="email" />
              </Col>
              <Col span={24}>
                <TextArea
                  placeholder="Your Message"
                  value={values.message || ""}
                  name="message"
                  onChange={handleChange}
                />
                <ValidationType type="message" />
              </Col>
              <ButtonContainer>
                <Button name="submit">{"Submit"}</Button>
              </ButtonContainer>
            </FormGroup>
          </Slide>
        </Col>
      </Row>
    </ContactContainer>
  );
};

export default Contact;
