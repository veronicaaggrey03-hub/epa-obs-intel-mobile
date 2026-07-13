import { View, Text } from 'react-native';
import { supabase } from '../utils/supabase';

export default function Test() {
  console.log('Supabase connected:', supabase);

  return (
    <View style={{
      flex:1,
      justifyContent:'center',
      alignItems:'center',
      backgroundColor:'#020617'
    }}>
      <Text style={{
        color:'#22d3ee',
        fontSize:20
      }}>
        Supabase Connected
      </Text>
    </View>
  );
}