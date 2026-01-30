import React, { useState, useEffect } from 'react';
import { 
    TextField, Button, Box, Typography, Grid, Paper, 
    IconButton, MenuItem, Select, FormControl, InputLabel,
    Chip, OutlinedInput, Alert, CircularProgress
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';

// Predefined categories
const CATEGORIES = ['Frühstück', 'Mittag', 'Abendessen'];

const RecipeForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [availableTags, setAvailableTags] = useState([]);
    
    // Form State
    const [recipe, setRecipe] = useState({
        name: '',
        category: '',
        portions: 4,
        prep_time: 30,
        instructions: '',
        calories: '',
        protein: '',
        fat: '',
        carbs: '',
        tags: [],
        ingredients: [{ amount: '', unit: '', ingredient: '' }]
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // Fetch tags and recipe data if edit mode
    useEffect(() => {
        const fetchData = async () => {
            try {
                const tagsRes = await api.get('/tags');
                setAvailableTags(tagsRes.data);

                if (isEditMode) {
                    setLoading(true);
                    const recipeRes = await api.get(`/recipes/${id}`);
                    const data = recipeRes.data;
                    
                    // Transform tags to array of IDs if necessary, or keep objects
                    // For Select, we usually need values. Let's assume API returns objects for tags
                    const tagIds = data.tags ? data.tags.map(t => t.id) : [];
                    
                    setRecipe({
                       ...data,
                       tags: tagIds,
                       ingredients: data.ingredients || []
                    });
                    
                    if (data.image_path) {
                        setImagePreview(`${import.meta.env.VITE_API_URL || 'http://localhost/rezepte/api'}/${data.image_path}`);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch data", err);
                setError('Fehler beim Laden der Daten');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, isEditMode]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setRecipe(prev => ({ ...prev, [name]: value }));
    };

    const handleIngredientChange = (index, field, value) => {
        const newIngredients = [...recipe.ingredients];
        newIngredients[index][field] = value;
        setRecipe(prev => ({ ...prev, ingredients: newIngredients }));
    };

    const addIngredient = () => {
        setRecipe(prev => ({
            ...prev,
            ingredients: [...prev.ingredients, { amount: '', unit: '', ingredient: '' }]
        }));
    };

    const removeIngredient = (index) => {
        const newIngredients = recipe.ingredients.filter((_, i) => i !== index);
        setRecipe(prev => ({ ...prev, ingredients: newIngredients }));
    };

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Format ingredient amounts based on unit
            const formattedIngredients = recipe.ingredients.map(ing => {
                const unit = ing.unit?.toLowerCase() || '';
                let amount = ing.amount;
                
                // For ml and g: convert to integer (no decimals)
                if (unit === 'ml' || unit === 'g') {
                    amount = Math.round(parseFloat(amount) || 0);
                } 
                // For other units: round to 1 decimal place
                else {
                    amount = Math.round((parseFloat(amount) || 0) * 10) / 10;
                }
                
                return { ...ing, amount };
            });

            const recipeData = { ...recipe, ingredients: formattedIngredients };

            // 1. Save Recipe Data
            let recipeId = id;
            if (isEditMode) {
                await api.put(`/recipes/${id}`, recipeData);
            } else {
                const res = await api.post('/recipes', recipeData);
                recipeId = res.data.id;
            }

            // 2. Upload Image if changed
            if (imageFile) {
                const formData = new FormData();
                formData.append('image', imageFile);
                await api.post(`/recipes/${recipeId}/image`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            navigate('/');
        } catch (err) {
            console.error("Save failed", err);
            setError('Speichern fehlgeschlagen: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    if (loading && isEditMode) return <CircularProgress />;

    return (
        <Paper elevation={3} sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                {isEditMode ? 'Rezept bearbeiten' : 'Neues Rezept'}
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                    {/* Basic Info */}
                    <Grid item xs={12} sm={8}>
                        <TextField
                            fullWidth
                            label="Rezeptname"
                            name="name"
                            value={recipe.name}
                            onChange={handleChange}
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth>
                            <InputLabel>Kategorie</InputLabel>
                            <Select
                                name="category"
                                value={recipe.category}
                                label="Kategorie"
                                onChange={handleChange}
                            >
                                {CATEGORIES.map(cat => (
                                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Stats */}
                    <Grid item xs={6} sm={3}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Portionen"
                            name="portions"
                            value={recipe.portions}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Zeit (Min)"
                            name="prep_time"
                            value={recipe.prep_time}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Kalorien (kcal)"
                            name="calories"
                            value={recipe.calories}
                            onChange={handleChange}
                        />
                    </Grid>

                    {/* Image Upload */}
                    <Grid item xs={12}>
                        <Box sx={{ border: '1px dashed grey', p: 2, textAlign: 'center', borderRadius: 1 }}>
                            <input
                                accept="image/*"
                                style={{ display: 'none' }}
                                id="raised-button-file"
                                type="file"
                                onChange={handleImageChange}
                            />
                            <label htmlFor="raised-button-file">
                                <Button variant="outlined" component="span" startIcon={<CloudUploadIcon />}>
                                    Bild hochladen
                                </Button>
                            </label>
                            {imagePreview && (
                                <Box sx={{ mt: 2 }}>
                                    <img src={imagePreview} alt="Preview" style={{ maxHeight: 200, maxWidth: '100%' }} />
                                </Box>
                            )}
                        </Box>
                    </Grid>

                    {/* Tags */}
                    <Grid item xs={12}>
                        <FormControl fullWidth>
                            <InputLabel>Tags</InputLabel>
                            <Select
                                multiple
                                name="tags"
                                value={recipe.tags}
                                onChange={handleChange}
                                input={<OutlinedInput label="Tags" />}
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => {
                                            const tag = availableTags.find(t => t.id === value);
                                            return <Chip key={value} label={tag ? tag.name : value} />;
                                        })}
                                    </Box>
                                )}
                            >
                                {availableTags.map((tag) => (
                                    <MenuItem key={tag.id} value={tag.id}>
                                        {tag.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Ingredients Section */}
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            minRows={4}
                            label="Zubereitung / Anleitung"
                            name="instructions"
                            value={recipe.instructions}
                            onChange={handleChange}
                            sx={{ mb: 2 }}
                        />
                        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Zutaten</Typography>
                        {recipe.ingredients.map((ing, index) => (
                            <Grid container spacing={1} key={index} sx={{ mb: 1 }} alignItems="center">
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth size="small"
                                        label="Menge"
                                        value={ing.amount}
                                        onChange={(e) => handleIngredientChange(index, 'amount', e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth size="small"
                                        label="Einheit"
                                        value={ing.unit}
                                        onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={5}>
                                    <TextField
                                        fullWidth size="small"
                                        label="Zutat"
                                        value={ing.ingredient}
                                        onChange={(e) => handleIngredientChange(index, 'ingredient', e.target.value)}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={1}>
                                    <IconButton onClick={() => removeIngredient(index)} color="error">
                                        <DeleteIcon />
                                    </IconButton>
                                </Grid>
                            </Grid>
                        ))}
                        <Button startIcon={<AddIcon />} onClick={addIngredient} sx={{ mt: 1 }}>
                            Zutat hinzufügen
                        </Button>
                    </Grid>

                    {/* Submit */}
                    <Grid item xs={12} sx={{ mt: 2 }}>
                        <Button 
                            type="submit" 
                            variant="contained" 
                            color="primary" 
                            size="large" 
                            startIcon={<SaveIcon />}
                            fullWidth
                            disabled={loading}
                        >
                            Speichern
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </Paper>
    );
};

export default RecipeForm;
