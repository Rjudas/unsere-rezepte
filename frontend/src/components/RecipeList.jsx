import React, { useState, useEffect } from 'react';
import { 
    Grid, Card, CardMedia, CardContent, Typography, CardActions, Button, 
    Container, Fab, TextField, InputAdornment, Box, MenuItem, Select, FormControl, InputLabel, Chip, OutlinedInput
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const CATEGORIES = ['Frühstück', 'Mittag', 'Abendessen'];

const RecipeList = ({ isAdmin = false }) => {
    const [recipes, setRecipes] = useState([]);
    const [filteredRecipes, setFilteredRecipes] = useState([]);
    const [availableTags, setAvailableTags] = useState([]);
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedTags, setSelectedTags] = useState([]);

    const navigate = useNavigate();

    useEffect(() => {
        fetchRecipes();
        fetchTags();
    }, []);

    useEffect(() => {
        let result = recipes;

        // 1. Search Term
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(r => 
                r.name.toLowerCase().includes(lowerTerm) || 
                (r.tags && r.tags.some(t => {
                   const tName = typeof t === 'object' ? t.name : t;
                   return tName.toLowerCase().includes(lowerTerm);
                }))
            );
        }

        // 2. Category Filter
        if (selectedCategory) {
            result = result.filter(r => r.category === selectedCategory);
        }

        // 3. Tags Filter (AND logic: recipe must have ALL selected tags)
        if (selectedTags.length > 0) {
            result = result.filter(r => {
                if (!r.tags) return false;
                const recipeTagIds = r.tags.map(t => typeof t === 'object' ? t.id : t);
                return selectedTags.every(tagId => recipeTagIds.includes(tagId));
            });
        }

        setFilteredRecipes(result);
    }, [searchTerm, selectedCategory, selectedTags, recipes]);

    const fetchRecipes = async () => {
        try {
            const res = await api.get('/recipes');
            setRecipes(res.data);
            setFilteredRecipes(res.data);
        } catch (err) {
            console.error("Failed to fetch recipes", err);
        }
    };

    const fetchTags = async () => {
        try {
            const res = await api.get('/tags');
            setAvailableTags(res.data);
        } catch (err) {
            console.error("Failed to fetch tags", err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Rezept wirklich löschen?')) {
            try {
                await api.delete(`/recipes/${id}`);
                setRecipes(prev => prev.filter(r => r.id !== id));
            } catch (err) {
                console.error("Delete failed", err);
            }
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
                <Typography variant="h4" component="h1">
                    {isAdmin ? 'Rezept-Verwaltung' : 'Alle Rezepte'}
                </Typography>
                {isAdmin && (
                    <Fab color="primary" aria-label="add" onClick={() => navigate('/admin/new')}>
                        <AddIcon />
                    </Fab>
                )}
            </Box>
            
            {/* Filters Section */}
            <Box sx={{ mb: 4, p: 2, bgcolor: 'background.paper', borderRadius: 1, boxShadow: 1 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            size="small"
                            variant="outlined"
                            placeholder="Suche..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Kategorie</InputLabel>
                            <Select
                                value={selectedCategory}
                                label="Kategorie"
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <MenuItem value=""><em>Alle</em></MenuItem>
                                {CATEGORIES.map(cat => (
                                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={5}>
                         <FormControl fullWidth size="small">
                            <InputLabel>Tags filtern</InputLabel>
                            <Select
                                multiple
                                value={selectedTags}
                                onChange={(e) => setSelectedTags(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                                input={<OutlinedInput label="Tags filtern" />}
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => {
                                             const tag = availableTags.find(t => t.id === value);
                                             return <Chip key={value} label={tag ? tag.name : value} size="small" />;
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
                </Grid>
            </Box>

            <Grid container spacing={3}>
                {filteredRecipes.map((recipe) => (
                    <Grid item key={recipe.id} xs={12} sm={6} md={4}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <CardMedia
                                component="img"
                                height="140"
                                image={recipe.image_path ? `${import.meta.env.VITE_API_URL || 'http://localhost/rezepte/api'}/${recipe.image_path}` : 'https://placehold.co/600x400?text=Kein+Bild'}
                                alt={recipe.name}
                            />
                            <CardContent sx={{ flexGrow: 1 }}>
                                <Typography gutterBottom variant="h5" component="div">
                                    {recipe.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {recipe.category} • {recipe.prep_time} Min • {recipe.calories || '?'} kcal
                                </Typography>
                                <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {recipe.tags && recipe.tags.map((tag, idx) => (
                                        <Chip key={idx} label={typeof tag === 'object' ? tag.name : tag} size="small" variant="outlined" />
                                    ))}
                                </Box>
                            </CardContent>
                            <CardActions>
                                <Button size="small" onClick={() => navigate(`/recipe/${recipe.id}`)}>Ansehen</Button>
                                {isAdmin && (
                                    <>
                                        <Button size="small" color="primary" onClick={() => navigate(`/admin/edit/${recipe.id}`)}>
                                            Edit
                                        </Button>
                                        <Button size="small" color="error" onClick={() => handleDelete(recipe.id)}>
                                            Delete
                                        </Button>
                                    </>
                                )}
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
                {filteredRecipes.length === 0 && (
                    <Grid item xs={12}>
                        <Typography align="center" color="text.secondary" sx={{ mt: 4 }}>
                            Keine Rezepte gefunden.
                        </Typography>
                    </Grid>
                )}
            </Grid>
        </Container>
    );
};

export default RecipeList;
