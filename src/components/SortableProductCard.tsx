import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { DayId } from '../store/types';
import type { ProductCard as ProductCardType } from '../store/types';
import { useMealStore } from '../store/useMealStore';
import { ProductCard } from './ProductCard';

interface SortableProductCardProps {
  dayId: DayId;
  card: ProductCardType;
}

export function SortableProductCard({ dayId, card }: SortableProductCardProps) {
  const removeProduct = useMealStore((s) => s.removeProduct);
  const updateProduct = useMealStore((s) => s.updateProduct);
  const addProduct = useMealStore((s) => s.addProduct);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isDragging ? { opacity: 0.4 } : {}),
  };

  return (
    <div ref={setNodeRef} style={style}>
      <ProductCard
        card={card}
        isDragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
        onDelete={() => removeProduct(dayId, card.id)}
        onUpdate={(patch) => updateProduct(dayId, card.id, patch)}
        onDuplicate={() =>
          addProduct(dayId, {
            productName: card.productName,
            price: card.price,
            quantity: card.quantity ?? 1,
            store: card.store ?? '',
            dish: card.dish ?? '',
          })
        }
      />
    </div>
  );
}
