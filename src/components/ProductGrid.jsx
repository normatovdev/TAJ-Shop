import ProductCards from "./ProductCards.jsx";

const ProductGrid = ({ products, loading, empty }) => {
  if (loading && products.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5" aria-busy="true">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="aspect-[3/4.4] animate-pulse rounded-[22px] bg-paper-deep" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <div className="rounded-[22px] bg-surface px-6 py-14 text-center">{empty}</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p, i) => (
        <ProductCards key={p.id} product={p} index={i} />
      ))}
    </div>
  );
};

export default ProductGrid;
