import { useGetPaymentOrderById } from "./api/generated";

function PaymentOrder() {
  const { data: paymentOrder, isLoading, isError } = useGetPaymentOrderById(42);

  if (isLoading || !paymentOrder) return <p>Načítavam platobný príkaz...</p>;
  if (isError) return <p style={{ color: "red" }}>Chyba</p>;

  return (
    <div>
      <h2>Detail platobného príkazu</h2>

      <pre>{JSON.stringify(paymentOrder.data, null, 2)}</pre>
    </div>
  );
}

export default PaymentOrder;
