import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography, Container, Button } from '@mui/material';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import RecipeList from './components/RecipeList';
import RecipeForm from './components/RecipeForm';

import RecipeDetail from './components/RecipeDetail';

function App() {
  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" color="default">
        <Toolbar>
            <Button component={Link} to="/" color="inherit" startIcon={<RestaurantMenuIcon sx={{ color: 'primary.main' }} />}>
                <Typography variant="h6" component="div" sx={{ color: 'primary.main', fontWeight: 'bold', textTransform: 'none' }}>
                    Unsere Rezepte
                </Typography>
            </Button>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <Button component={Link} to="/" color="inherit">Übersicht</Button>
          <Button component={Link} to="/admin" color="inherit">Admin</Button>
        </Toolbar>
      </AppBar>

      <Container component="main" sx={{ flexGrow: 1, py: 3 }}>
        <Routes>
          <Route path="/" element={<RecipeList />} />
          <Route path="/recipe/:id" element={<RecipeDetail />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<RecipeList isAdmin={true} />} />
          <Route path="/admin/new" element={<RecipeForm />} />
          <Route path="/admin/edit/:id" element={<RecipeForm />} />
        </Routes>
      </Container>

      <Box component="footer" sx={{ py: 3, px: 2, mt: 'auto', backgroundColor: 'grey.200' }}>
        <Container maxWidth="sm">
          <Typography variant="body2" color="text.secondary" align="center">
            &copy; {new Date().getFullYear()} Unsere Familienrezepte
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
