import { useCarsUiStore } from '../store/useCarsUiStore';

interface FavoriteButtonProps {
  carId: string;
  label?: boolean; // true: przycisk z tekstem (widok szczegółów), false: sama gwiazdka (lista)
}

export function FavoriteButton({ carId, label = false }: FavoriteButtonProps) {
  const isFavorite = useCarsUiStore((s) => s.favoriteIds.includes(carId));
  const toggleFavorite = useCarsUiStore((s) => s.toggleFavorite);
  const title = isFavorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych';

  return (
    <button
      type="button"
      className={`fav-btn${isFavorite ? ' fav-btn--active' : ''}${label ? ' fav-btn--label' : ''}`}
      onClick={() => toggleFavorite(carId)}
      aria-pressed={isFavorite}
      aria-label={title}
      title={title}
    >
      <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span>
      {label && <span>{isFavorite ? 'W ulubionych' : 'Dodaj do ulubionych'}</span>}
    </button>
  );
}
