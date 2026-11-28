import { useEffect, useState } from 'react';
import { Container, Table, Button } from 'react-bootstrap';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function ReceiptsPending() {
  const [proofs, setProofs] = useState([]);

  const loadProofs = async () => {
    try {
      const res = await api.get('/admin/orders/receipts/pending');
      setProofs(res.data);
    } catch (error) {
      toast.error('Erro ao carregar comprovantes');
    }
  };

  useEffect(() => {
    loadProofs();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await api.patch(`/admin/orders/receipts/${id}/${action}`);
      toast.success(`Comprovante ${action === 'approve' ? 'aprovado' : 'recusado'}`);
      loadProofs();
    } catch (error) {
      toast.error('Erro ao atualizar comprovante');
    }
  };

  // O comprovante só é entregue com o token do admin, então não dá para
  // usar um link comum: baixamos o arquivo autenticado e abrimos numa aba.
  const openReceipt = async (id) => {
    const tab = window.open('', '_blank');
    try {
      const res = await api.get(`/admin/orders/receipts/${id}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      if (tab) tab.location.href = url; else window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      if (tab) tab.close();
      toast.error('Erro ao abrir comprovante');
    }
  };

  return (
    <Container className="py-4">
      <h2 className="mb-3">Recibos pendentes</h2>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Pedido</th>
            <th>Cliente</th>
            <th>Status</th>
            <th>Arquivo</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {proofs.map((proof) => (
            <tr key={proof.id}>
              <td>{proof.id}</td>
              <td>{proof.Order?.id || proof.orderId}</td>
              <td>{proof.Order?.Customer?.name || proof.Order?.customerName || '—'}</td>
              <td>{proof.status}</td>
              <td>
                {proof.filePath ? (
                  <Button size="sm" variant="link" className="p-0" onClick={() => openReceipt(proof.id)}>Ver arquivo</Button>
                ) : '—'}
              </td>
              <td>
                <Button size="sm" variant="success" className="me-2" onClick={() => handleAction(proof.id, 'approve')}>
                  Aprovar
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleAction(proof.id, 'reject')}>
                  Recusar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}
