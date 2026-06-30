import { useState } from "react";
import "../SubmitRecipe/submitrecipe.css";
import { submitRecipe } from "../../api";

const SubmitRecipeForm = () => {
  const [recipe, setRecipe] = useState({
    name: "",
    description: "",
    category: "Main Dish",
    ingredients: [""],
    steps: [""],
    cookingTime: "",
    difficulty: "Easy",
    image: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setRecipe((current) => ({ ...current, [name]: value }));
  };

  const updateList = (field, index, value) => {
    setRecipe((current) => {
      const nextItems = [...current[field]];
      nextItems[index] = value;
      return { ...current, [field]: nextItems };
    });
  };

  const addListItem = (field) => {
    setRecipe((current) => ({ ...current, [field]: [...current[field], ""] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await submitRecipe(recipe);
      setMessage("Recipe submitted for review.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="submit-recipe-form">
      <h2>Submit Your Recipe</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <label>Recipe Name</label>
        <input type="text" name="name" value={recipe.name} onChange={handleChange} required />

        <label>Description</label>
        <textarea name="description" value={recipe.description} onChange={handleChange} required />

        <label>Category</label>
        <select name="category" value={recipe.category} onChange={handleChange} required>
          <option value="Main Dish">Main Dish</option>
          <option value="Soup">Soup</option>
          <option value="Snack">Snack</option>
          <option value="Dessert">Dessert</option>
          <option value="Side">Side</option>
        </select>

        <label>Ingredients</label>
        {recipe.ingredients.map((ingredient, index) => (
          <input key={`ingredient-${index}`} type="text" value={ingredient} onChange={(event) => updateList("ingredients", index, event.target.value)} required />
        ))}
        <button type="button" onClick={() => addListItem("ingredients")}>Add Ingredient</button>

        <label>Steps</label>
        {recipe.steps.map((step, index) => (
          <textarea key={`step-${index}`} value={step} onChange={(event) => updateList("steps", index, event.target.value)} required />
        ))}
        <button type="button" onClick={() => addListItem("steps")}>Add Step</button>

        <label>Cooking Time</label>
        <input type="text" name="cookingTime" value={recipe.cookingTime} onChange={handleChange} required />

        <label>Difficulty</label>
        <select name="difficulty" value={recipe.difficulty} onChange={handleChange} required>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <label>Image URL</label>
        <input type="text" name="image" value={recipe.image} onChange={handleChange} />

        <button type="submit">Submit Recipe</button>
      </form>
    </div>
  );
};

export default SubmitRecipeForm;
