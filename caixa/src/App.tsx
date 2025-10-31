
          import { useState } from "react";
import {
  Layout,
  Typography,
  Card,
  Form,
  Input,
  Button,
  Table,
  Select,
  Row,
  Col,
  message
} from "antd";
import { Pie } from "@ant-design/plots";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "antd/dist/reset.css";
import "./App.css";

const { Content, Header } = Layout;
const { Title } = Typography;

interface Registro {
  tipo: string;
  valor: number;
  descricao: string;
  data: string;
}

export default function App() {
  const [entradas, setEntradas] = useState<Registro[]>([]);
  const [saidas, setSaidas] = useState<Registro[]>([]);
  const [tipoServico, setTipoServico] = useState<string[]>([
    "Manutenção em Computador",
    "Manutenção em Celular",
    "Manutenção Elétrica",
    "Benefício",
  ]);
  const [tipoSaida, setTipoSaida] = useState<string[]>([
    "Mercado",
    "Energia",
    "Água",
    "Internet",
    "Diversos",
  ]);
  const [reportType, setReportType] = useState<"entrada" | "saida">("entrada");

  // Form refs
  const [formEntrada] = Form.useForm();
  const [formSaida] = Form.useForm();

  const adicionarNovoTipo = (lista: string[], setLista: any, valor: string) => {
    if (valor && !lista.includes(valor)) {
      setLista([...lista, valor]);
      message.success("Novo tipo adicionado!");
    }
  };

  const onFinishEntrada = (values: any) => {
    const registro: Registro = {
      ...values,
      valor: Number(values.valor),
      data: new Date().toLocaleDateString(),
    };
    setEntradas([...entradas, registro]);
    message.success("Entrada adicionada!");
    formEntrada.resetFields();
  };

  const onFinishSaida = (values: any) => {
    const registro: Registro = {
      ...values,
      valor: Number(values.valor),
      data: new Date().toLocaleDateString(),
    };
    setSaidas([...saidas, registro]);
    message.success("Saída adicionada!");
    formSaida.resetFields();
  };

  const savePDF = async () => {
    const reportSection = document.getElementById("report-section");
    if (!reportSection) return;

    const canvas = await html2canvas(reportSection);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Relatorio_${reportType}.pdf`);
  };

  const imprimir = () => window.print();

  const columns = [
    { title: "Tipo", dataIndex: "tipo" },
    { title: "Valor", dataIndex: "valor" },
    { title: "Descrição", dataIndex: "descricao" },
    { title: "Data", dataIndex: "data" },
  ];

  const dataSource = reportType === "entrada" ? entradas : saidas;
  const chartData = dataSource.map((item) => ({
  x: item.tipo,       // mantém type para colorField
  y: Number(item.valor) || 0,
  }));
  const total = chartData.reduce((acc, item) => acc + item.y, 0);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ background: "#001529", padding: "10px" }}>
        <Title level={3} style={{ color: "white", textAlign: "center" }}>
          Caixa de Controle - Entradas e Saídas
        </Title>
      </Header>

      <Content
        style={{
          padding: "24px",
          overflowY: "auto",
          maxHeight: "calc(100vh - 64px)",
        }}
      >
        <Row gutter={[16, 16]}>
          {/* ENTRADAS */}
          <Col xs={24} md={12}>
            <Card title="Entrada de Valores" bordered>
              <Form layout="vertical" form={formEntrada} onFinish={onFinishEntrada}>
                <Form.Item name="tipo" label="Tipo de Serviço" required>
                  <Select
                    placeholder="Selecione ou adicione um tipo"
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <div style={{ display: "flex", gap: 8, padding: 8 }}>
                          <Input
                            placeholder="Novo tipo"
                            onPressEnter={(e) => {
                              adicionarNovoTipo(
                                tipoServico,
                                setTipoServico,
                                (e.target as HTMLInputElement).value
                              );
                              (e.target as HTMLInputElement).value = "";
                            }}
                          />
                        </div>
                      </>
                    )}
                  >
                    {tipoServico.map((item) => (
                      <Select.Option key={item} value={item}>
                        {item}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item name="valor" label="Valor (R$)" required>
                  <Input type="number" min={0} />
                </Form.Item>

                <Form.Item name="descricao" label="Descrição">
                  <Input />
                </Form.Item>

                <Button type="primary" htmlType="submit" block>
                  Adicionar Entrada
                </Button>
              </Form>

              <Table
                columns={columns}
                dataSource={entradas}
                pagination={false}
                className="mt-4"
                scroll={{ y: 300 }}
              />
            </Card>
          </Col>

          {/* SAÍDAS */}
          <Col xs={24} md={12}>
            <Card title="Saída de Valores" bordered>
              <Form layout="vertical" form={formSaida} onFinish={onFinishSaida}>
                <Form.Item name="tipo" label="Tipo de Saída" required>
                  <Select
                    placeholder="Selecione ou adicione um tipo"
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <div style={{ display: "flex", gap: 8, padding: 8 }}>
                          <Input
                            placeholder="Novo tipo"
                            onPressEnter={(e) => {
                              adicionarNovoTipo(
                                tipoSaida,
                                setTipoSaida,
                                (e.target as HTMLInputElement).value
                              );
                              (e.target as HTMLInputElement).value = "";
                            }}
                          />
                        </div>
                      </>
                    )}
                  >
                    {tipoSaida.map((item) => (
                      <Select.Option key={item} value={item}>
                        {item}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item name="valor" label="Valor (R$)" required>
                  <Input type="number" min={0} />
                </Form.Item>

                <Form.Item name="descricao" label="Descrição">
                  <Input />
                </Form.Item>

                <Button type="primary" htmlType="submit" block>
                  Adicionar Saída
                </Button>
              </Form>

              <Table
                columns={columns}
                dataSource={saidas}
                pagination={false}
                className="mt-4"
                scroll={{ y: 300 }}
              />
            </Card>
          </Col>
        </Row>

        {/* RELATÓRIOS */}
        <Card title="Relatórios" className="mt-6">
          <Select
            value={reportType}
            onChange={(v) => setReportType(v)}
            style={{ width: 200, marginBottom: 16 }}
          >
            <Select.Option value="entrada">Entradas</Select.Option>
            <Select.Option value="saida">Saídas</Select.Option>
          </Select>

          <div
            id="report-section"
            className="p-4"
            style={{ minHeight: 400, overflowY: "auto" }}
          >
            {dataSource.length === 0 ? (
              <p>Nenhum registro para exibir.</p>
            ) : (
              <>
                <Table
                  dataSource={dataSource}
                  columns={columns}
                  pagination={false}
                  rowKey={(r) => r.tipo + r.data + r.valor}
                  className="mb-4"
                  scroll={{ y: 300 }}
                />

                <Pie
  data={chartData}
  angleField="y"
  colorField="x"
  radius={0.8}
  label={{ type: "outer", content: "{x} ({percentage})" }}
  tooltip={{
    fields: ["x", "y"],
    formatter: (datum) => ({
      name: datum.x,
      value: datum.y,
    }),
  }}
  interactions={[{ type: "element-active" }]}
  statistic={{
    title: false,
    content: `Total: R$ ${total.toFixed(2)}`,
                    
                  }}
                />
              </>
            )}
          </div>

          <div style={{ display: "flex", gap: 16, marginTop: 20 }}>
            <Button onClick={savePDF}>Salvar PDF</Button>
            <Button onClick={imprimir}>Imprimir</Button>
          </div>
        </Card>
      </Content>
    </Layout>
  );
}