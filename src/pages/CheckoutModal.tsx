import { useState, useEffect } from 'react';
import { api, type CartItem, type DeliveryMethod, type PaymentMethod, type AddressData } from '../api/api';

interface Props {
  customerId: number;
  items: CartItem[];
  cartTotal: number;
  onSuccess: () => void;
  onCancel: () => void;
}

const emptyAddress: AddressData = { street: '', city: '', postalCode: '', country: '' };

function AddressFields({
  prefix,
  value,
  onChange,
}: {
  prefix: string;
  value: AddressData;
  onChange: (v: AddressData) => void;
}) {
  const field = (name: keyof AddressData, label: string, placeholder: string) => (
    <div className="field">
      <label htmlFor={`${prefix}-${name}`}>{label}</label>
      <input
        id={`${prefix}-${name}`}
        type="text"
        placeholder={placeholder}
        value={value[name]}
        onChange={(e) => onChange({ ...value, [name]: e.target.value })}
        required
      />
    </div>
  );

  return (
    <>
      {field('street', 'Ulica i numer', 'ul. Marszałkowska 1')}
      <div className="field-row">
        {field('postalCode', 'Kod pocztowy', '00-001')}
        {field('city', 'Miasto', 'Warszawa')}
      </div>
      {field('country', 'Kraj', 'Poland')}
    </>
  );
}

export default function CheckoutModal({ customerId, items, cartTotal, onSuccess, onCancel }: Props) {
  const [billing, setBilling] = useState<AddressData>(emptyAddress);
  const [shipping, setShipping] = useState<AddressData>(emptyAddress);
  const [sameAddress, setSameAddress] = useState(true);
  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethod[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedDelivery, setSelectedDelivery] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getDeliveryMethods(), api.getPaymentMethods()])
      .then(([dm, pm]) => {
        setDeliveryMethods(dm);
        setPaymentMethods(pm);
        if (dm.length > 0) setSelectedDelivery(dm[0].id);
        if (pm.length > 0) setSelectedPayment(pm[0].id);
      })
      .catch(() => {})
      .finally(() => setLoadingMethods(false));
  }, []);

  const handleSameAddressChange = (checked: boolean) => {
    setSameAddress(checked);
    if (checked) setShipping(emptyAddress);
  };

  const selectedDeliveryMethod = deliveryMethods.find((d) => d.id === selectedDelivery);
  const totalWithDelivery = cartTotal + (selectedDeliveryMethod ? Number(selectedDeliveryMethod.price) : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.createOrder({
        customerId,
        items,
        billingAddress: billing,
        shippingAddress: sameAddress ? undefined : shipping,
        deliveryMethodId: selectedDelivery ?? undefined,
        paymentMethodId: selectedPayment ?? undefined,
      });
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Błąd składania zamówienia');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-overlay" onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="checkout-modal">
        <div className="checkout-header">
          <h2>Finalizacja zamówienia</h2>
          <button className="checkout-close" onClick={onCancel}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="checkout-body">
          {error && <p className="error">{error}</p>}

          {/* Adres rozliczeniowy */}
          <section className="checkout-section">
            <h3>Adres rozliczeniowy</h3>
            <AddressFields prefix="billing" value={billing} onChange={setBilling} />
          </section>

          {/* Checkbox */}
          <label className="checkout-same-label">
            <input
              type="checkbox"
              checked={sameAddress}
              onChange={(e) => handleSameAddressChange(e.target.checked)}
            />
            Adres dostawy jest taki sam jak adres rozliczeniowy
          </label>

          {/* Adres dostawy */}
          {!sameAddress && (
            <section className="checkout-section">
              <h3>Adres dostawy</h3>
              <AddressFields prefix="shipping" value={shipping} onChange={setShipping} />
            </section>
          )}

          {/* Metoda dostawy */}
          <section className="checkout-section">
            <h3>Metoda dostawy</h3>
            {loadingMethods ? (
              <p className="checkout-loading">Ładowanie...</p>
            ) : deliveryMethods.length === 0 ? (
              <p className="checkout-empty">Brak dostępnych metod dostawy</p>
            ) : (
              <div className="method-group">
                {deliveryMethods.map((dm) => (
                  <label
                    key={dm.id}
                    className={`method-option${selectedDelivery === dm.id ? ' method-option--selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={dm.id}
                      checked={selectedDelivery === dm.id}
                      onChange={() => setSelectedDelivery(dm.id)}
                    />
                    <div className="method-option-info">
                      <span className="method-option-name">{dm.name}</span>
                      <span className="method-option-code">{dm.code}</span>
                    </div>
                    <span className="method-option-price">{Number(dm.price).toFixed(2)} zł</span>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* Metoda płatności */}
          <section className="checkout-section">
            <h3>Metoda płatności</h3>
            {loadingMethods ? (
              <p className="checkout-loading">Ładowanie...</p>
            ) : paymentMethods.length === 0 ? (
              <p className="checkout-empty">Brak dostępnych metod płatności</p>
            ) : (
              <div className="method-group">
                {paymentMethods.map((pm) => (
                  <label
                    key={pm.id}
                    className={`method-option${selectedPayment === pm.id ? ' method-option--selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={pm.id}
                      checked={selectedPayment === pm.id}
                      onChange={() => setSelectedPayment(pm.id)}
                    />
                    <div className="method-option-info">
                      <span className="method-option-name">{pm.name}</span>
                      <span className="method-option-code">{pm.code}</span>
                    </div>
                    {pm.description && (
                      <span className="method-option-desc">{pm.description}</span>
                    )}
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* Podsumowanie */}
          <div className="checkout-summary">
            <div className="checkout-summary-row">
              <span>Produkty ({items.reduce((s, i) => s + i.quantity, 0)} szt.)</span>
              <span>{cartTotal.toFixed(2)} zł</span>
            </div>
            {selectedDeliveryMethod && (
              <div className="checkout-summary-row">
                <span>Dostawa ({selectedDeliveryMethod.name})</span>
                <span>{Number(selectedDeliveryMethod.price).toFixed(2)} zł</span>
              </div>
            )}
            <div className="checkout-summary-row checkout-summary-total">
              <span>Razem</span>
              <span>{totalWithDelivery.toFixed(2)} zł</span>
            </div>
          </div>

          <div className="checkout-footer">
            <button type="button" className="btn-ghost" onClick={onCancel}>
              Anuluj
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Składanie...' : 'Złóż zamówienie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
