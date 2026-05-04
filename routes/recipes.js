const express = require('express');
const Recipe = require('../models/recipe');
const router = express.Router();

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
}

// GET /recipes
router.get('/recipes', async (req, res) => {
  const recipes = await Recipe.find({});
  res.render('recipes', { recipes });
});

// GET /recipe/new
router.get('/recipe/new', ensureAuth, (req, res) => {
  res.render('new-recipe');
});

// POST /recipe
router.post('/recipe', ensureAuth, async (req, res) => {
  try {
    const { dishName, ingredients, cookingTime, difficulty, instructions } = req.body;
    const ingr = ingredients.split(',').map(s => s.trim()).filter(Boolean);
    const recipe = new Recipe({ dishName, ingredients: ingr, cookingTime: Number(cookingTime), difficulty, instructions, author: req.user._id });
    await recipe.save();
    res.redirect('/recipes');
  } catch (err) {
    res.redirect('/recipe/new');
  }
});

// GET /recipes/:id
router.get('/recipes/:id', async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).populate('author');
  if (!recipe) return res.status(404).send('Not found');
  res.render('show-recipe', { recipe });
});

// GET /recipes/:id/edit
router.get('/recipes/:id/edit', ensureAuth, async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).send('Not found');
  if (!recipe.author.equals(req.user._id)) return res.redirect('/recipes');
  res.render('edit-recipe', { recipe });
});

// PUT /recipes/:id
router.put('/recipes/:id', ensureAuth, async (req, res) => {
  const { ingredients, cookingTime, difficulty, instructions } = req.body;
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).send('Not found');
  if (!recipe.author.equals(req.user._id)) return res.redirect('/recipes');
  // dishName must not be editable
  recipe.ingredients = ingredients.split(',').map(s => s.trim()).filter(Boolean);
  recipe.cookingTime = Number(cookingTime);
  recipe.difficulty = difficulty;
  recipe.instructions = instructions;
  await recipe.save();
  res.redirect(`/recipes/${recipe._id}`);
});

// DELETE /recipes/:id
router.delete('/recipes/:id', ensureAuth, async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).send('Not found');
  if (!recipe.author.equals(req.user._id)) return res.redirect('/recipes');
  await recipe.deleteOne();
  res.redirect('/recipes');
});

module.exports = router;
