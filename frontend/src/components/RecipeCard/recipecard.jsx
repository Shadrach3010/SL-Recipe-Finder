import "../RecipeCard/recipecard.css";
import image from "../../assets/sierra-leone-table.png";

const RecipeCard = ({ recipe }) => {
  return (
    <div className="recipe-card">
      <img src={recipe.image || image} alt={recipe.name} />
      <h3>{recipe.name}</h3>
      <p>{recipe.description}</p>
      <button type="button">View Recipe</button>
    </div>
  );
};

export default RecipeCard;
