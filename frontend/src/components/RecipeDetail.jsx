import React, { useState, useEffect } from 'react';
import { 
    Container, Typography, Box, Grid, Paper, Chip, Divider, Button, 
    List, ListItem, ListItemText, CircularProgress, IconButton
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

const RecipeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const res = await api.get(`/recipes/${id}`);
                setRecipe(res.data);
            } catch (err) {
                console.error("Failed to fetch recipe", err);
                setError("Rezept konnte nicht geladen werden.");
            } finally {
                setLoading(false);
            }
        };

        fetchRecipe();
    }, [id]);

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    if (error) return <Container sx={{ mt: 4 }}><Typography color="error">{error}</Typography></Container>;
    if (!recipe) return <Container sx={{ mt: 4 }}><Typography>Rezept nicht gefunden.</Typography></Container>;

    const imageUrl = recipe.image_path 
        ? `${import.meta.env.VITE_API_URL || 'http://localhost/rezepte/api'}/${recipe.image_path}`
        : 'https://placehold.co/800x400?text=Kein+Bild';

    return (
        <Container maxWidth="md" sx={{ mt: 2 }}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>
                Zurück
            </Button>

            <Paper elevation={3} sx={{ overflow: 'hidden', mb: 4 }}>
                <Box 
                    component="img"
                    sx={{
                        width: '100%',
                        height: 300,
                        objectFit: 'cover',
                        display: 'block'
                    }}
                    src={imageUrl}
                    alt={recipe.name}
                />
                
                <Box sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Typography variant="h3" component="h1" gutterBottom>
                            {recipe.name}
                        </Typography>
                        <Button 
                            startIcon={<EditIcon />} 
                            variant="outlined" 
                            size="small"
                            onClick={() => navigate(`/admin/edit/${recipe.id}`)}
                        >
                            Bearbeiten
                        </Button>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                        <Chip label={recipe.category} color="primary" variant="outlined" />
                        {recipe.tags && recipe.tags.map(tag => (
                            <Chip key={tag.id} label={tag.name} size="small" />
                        ))}
                    </Box>

                    <Grid container spacing={4} sx={{ mb: 4 }}>
                        <Grid item xs={4} sx={{ textAlign: 'center' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <AccessTimeIcon color="action" />
                                <Typography variant="subtitle2" sx={{ mt: 1 }}>Zubereitung</Typography>
                                <Typography variant="h6">{recipe.prep_time} Min</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={4} sx={{ textAlign: 'center' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <RestaurantIcon color="action" />
                                <Typography variant="subtitle2" sx={{ mt: 1 }}>Portionen</Typography>
                                <Typography variant="h6">{recipe.portions}</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={4} sx={{ textAlign: 'center' }}>
                             <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <LocalFireDepartmentIcon color="action" />
                                <Typography variant="subtitle2" sx={{ mt: 1 }}>Kalorien</Typography>
                                <Typography variant="h6">{recipe.calories || '-'} kcal</Typography>
                            </Box>
                        </Grid>
                    </Grid>

                    <Divider sx={{ mb: 3 }} />

                    <Grid container spacing={4}>
                        <Grid item xs={12} md={5}>
                             <Typography variant="h5" gutterBottom>Zutaten</Typography>
                             <Paper variant="outlined" sx={{ p: 2 }}>
                                <List dense>
                                    {recipe.ingredients && recipe.ingredients.map((ing, idx) => (
                                        <ListItem key={idx} divider={idx < recipe.ingredients.length - 1}>
                                            <ListItemText 
                                                primary={`${ing.amount || ''} ${ing.unit || ''} ${ing.ingredient}`} 
                                                primaryTypographyProps={{ variant: 'body1' }}
                                            />
                                        </ListItem>
                                    ))}
                                    {(!recipe.ingredients || recipe.ingredients.length === 0) && (
                                        <Typography variant="body2" color="text.secondary">Keine Zutaten angegeben.</Typography>
                                    )}
                                </List>
                             </Paper>
                        </Grid>
                        
                        <Grid item xs={12} md={7}>
                            <Typography variant="h5" gutterBottom>Zubereitung</Typography>
                            <Typography variant="body1" sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                                {recipe.instructions || 'Keine Anleitung vorhanden.'}
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>
        </Container>
    );
};

export default RecipeDetail;
