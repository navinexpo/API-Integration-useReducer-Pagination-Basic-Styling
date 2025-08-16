import React, {useReducer, useEffect} from 'react';
import axios from 'axios';
import './App.css';

const USER_PER_PAGE = 5;

const initialData = {
  users: [],
  selectedUsers: [],
  loading: false,
  error: null,
  query: '',
  currentPage: 1,
}

const reducer = (state,action) => {
  switch(action.type){
    case "FETCH_INIT": 
      return {
        ...state,
        loading: state.users.length === 0,
      };
    case "FETCH_SUCCESS" : 
      return {
        ...state,
        users: action.payload,
        loading: false,
        currentPage: 1,
      };
    case "FETCH_FAILURE":
      return {
        ...state,
        error: action.payload,
        currentPage: 1,
      };
    case "SET_QUERY": 
      return {
        ...state,
        query: action.payload,
        currentPage: 1,
      };
    case "SET_PAGE" : 
      return {
        ...state,
        currentPage: action.payload,
      }
    default: return state;
  }
};

const App = () => {
  const [ state, dispatch] = useReducer(reducer, initialData);
  const { users, query, error, loading, currentPage} = state;

  useEffect(()=> {
    const timer = setTimeout(()=> {
      const fetchData = async () => {
        dispatch( { type: 'FETCH_INIT'});
        try{
          const res = await axios.get("https://jsonplaceholder.typicode.com/users");
          const filtered = res.data.filter((user)=> user.name.toLowerCase().includes(query.toLowerCase()));
          dispatch({ type: 'FETCH_SUCCESS', payload: filtered});
        }catch(error){
          dispatch({ type: "FETCH_FAILURE", payload: error.message});
        }
      }
      fetchData();
    }, 400);
    return () => clearTimeout(timer);
  },[query]);

  //pagination logic
  const startIndex = ( currentPage - 1) * USER_PER_PAGE;
  const paginatedUsers = users.slice(startIndex, startIndex + USER_PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(users.length/USER_PER_PAGE));

  return (
    <>
    <div className="container">
       <div className="title">React dashboard </div>
       <input 
        type = "text"
        placeholder = "Search By name"
        value={query}
        onChange={(e)=> dispatch( { type: "SET_QUERY", payload: e.target.value})} 
      />
      {loading && <div>Loading</div>}
      {error && <div>Error: {error}</div>}
      {!loading && !error && paginatedUsers.length > 0
      ? 
       <>
       <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME</th>
            </tr>
          </thead>
          <tbody>
            { paginatedUsers.map((item)=> (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={()=> dispatch({ type: 'SET_PAGE', payload: currentPage -1})}
          >-</button>
          <span>{currentPage} of {totalPages}</span>
          <button
            disabled={currentPage === totalPages}
            onClick={ ()=> dispatch({ type: 'SET_PAGE', payload: currentPage + 1})}
          >+</button>
        </div>
        </>
      :
      (<div>No data</div>)
    }
    </div>
    </>

  )
}
export default App;