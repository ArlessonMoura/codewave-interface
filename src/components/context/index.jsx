import PropTypes from 'prop-types';
import { useState } from 'react';
import MyContext from './MyContext';



function Provider({ children }) {
  const [logged, setLogged] = useState(true);
  
  const contextValue = {
    logged,
    setLogged
  };   
  

  // useEffect(() => {
    
    
  // }, []);  

  return (
    <MyContext.Provider value={ contextValue }>
      {children}
    </MyContext.Provider>
  );
}

Provider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Provider;