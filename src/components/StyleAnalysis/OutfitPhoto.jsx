// Outfit photo, or a plain placeholder while no photo is available
const OutfitPhoto = ({ src, alt = "Outfit photo" }) => {
  if (src) {
    return <img className="outfit-photo" src={src} alt={alt} />;
  }

  return (
    <div className="outfit-photo outfit-photo--placeholder" role="img" aria-label="Outfit photo not available">
      Outfit photo
    </div>
  );
};

export default OutfitPhoto;
