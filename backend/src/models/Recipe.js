import mongoose from "mongoose";

const recipeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 90,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    category: {
      type: String,
      required: true,
      enum: ["Main Dish", "Soup", "Snack", "Dessert", "Side"],
    },
    ingredients: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],
    steps: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],
    cookingTime: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ["Easy", "Medium", "Hard"],
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    contributorName: {
      type: String,
      trim: true,
      default: "Community cook",
      maxlength: 80,
    },
    region: {
      type: String,
      trim: true,
      default: "Sierra Leone",
      maxlength: 80,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    votes: {
      approve: [{ type: String }],
      reject: [{ type: String }],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

recipeSchema.virtual("score").get(function getScore() {
  return (this.votes?.approve?.length || 0) - (this.votes?.reject?.length || 0);
});

export default mongoose.model("Recipe", recipeSchema);
