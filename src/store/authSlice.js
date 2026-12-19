import { createSlice } from "@reduxjs/toolkit";



const initialState = {
  isAuthenticated: false,
  user: null,
  token: null,
  loading:true,
}



const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {

    login: (state, action) => {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.loading = false;

      localStorage.setItem("auth", JSON.stringify(action.payload));
    },



    logout: (state) => {

      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.loading = false;


      localStorage.removeItem("auth");

    },



    loadFromStorage: (state) => {

      const userData = JSON.parse(localStorage.getItem("auth"));

      if (userData) {
        state.isAuthenticated = true;
        state.user = userData.user;
        state.token = userData.token;
      }
      
      state.loading = false;


    },


    clearLocalStorage:(state)=>{
      localStorage.removeItem("auth");
    }




  }


})





export const { login, logout, loadFromStorage,clearLocalStorage } = authSlice.actions;


export default authSlice.reducer;