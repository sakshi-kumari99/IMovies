import React, { createContext, useContext, useState } from 'react';

const CITIES = ['All', 'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune'];

const CityContext = createContext(null);

export const CityProvider = ({ children }) => {
  const [city, setCityState] = useState(() => localStorage.getItem('imovies_city') || 'Mumbai');
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const setCity = (nextCity) => {
    setCityState(nextCity);
    localStorage.setItem('imovies_city', nextCity);
    setCityModalOpen(false);
  };

  return (
    <CityContext.Provider value={{ city, setCity, cities: CITIES, cityModalOpen, setCityModalOpen }}>
      {children}
    </CityContext.Provider>
  );
};

export const useCity = () => useContext(CityContext);
