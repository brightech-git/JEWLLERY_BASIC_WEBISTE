import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface LocationState {
    pincode: string;
}

const initialState: LocationState = {
    pincode: "",
};

const LocationSlice = createSlice({
    name: "location",
    initialState,
    reducers: {
        setPincode: (state, action: PayloadAction<string>) => {
            state.pincode = action.payload;
        },
    },
});

export const { setPincode } = LocationSlice.actions;
export default LocationSlice.reducer;
