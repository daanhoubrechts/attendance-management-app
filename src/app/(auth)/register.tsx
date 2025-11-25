import { registerUser } from "@core/modules/auth/api.auth";
import { Button } from "@react-navigation/elements";
import { View, Text } from "react-native";

const Register = () => {
    const handleRegister = () => {
        registerUser({
            email: "jarnteki@arteveldehs.be",
            password: "test123",
            first_name: "Jarne",
            last_name: "Tekin",
        }).then(()=>{
            
        })
    }
    return (
        <View>
            <Text>Register screen</Text>
           <Button onPress={handleRegister}>Register</Button>
        </View>
    )
}

export default Register;