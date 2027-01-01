import React, { useState } from "react";
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar, StyleSheet } from "react-native";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "https://yatharthlearns.vercel.app/api/chat";
const starter = [{ role: "assistant", content: "नमस्ते! मैं Yatharth AI हूँ। पढ़ाई, आइडिया और रोज़मर्रा के सवालों में मदद कर सकता हूँ। आज क्या सीखना या बनाना है?" }];

export default function App() {
  const [messages, setMessages] = useState(starter);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(text = input) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    const next = [...messages, { role: "user", content: prompt }];
    setMessages(next); setInput(""); setBusy(true); setError("");
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12).map(({ role, content }) => ({ role, content })) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "अभी जवाब नहीं मिल पाया।");
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e.message || "कनेक्शन नहीं हो पाया। इंटरनेट और AI सर्वर जाँचें।");
    } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#081226" />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.header}>
          <View style={styles.brandMark}><Text style={styles.brandGlyph}>✦</Text></View>
          <View style={{ flex: 1 }}><Text style={styles.brand}>YATHARTH <Text style={styles.brandAccent}>AI</Text></Text><Text style={styles.subBrand}>YOUR SMART LEARNING COMPANION</Text></View>
          <View style={styles.online}><View style={styles.dot}/><Text style={styles.onlineText}>READY</Text></View>
        </View>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>✧  INTELLIGENCE, REIMAGINED</Text>
          <Text style={styles.heroTitle}>आपका AI साथी<Text style={styles.accent}>.</Text></Text>
          <Text style={styles.heroCopy}>पूछिए, सीखिए और नए ideas बनाइए।</Text>
        </View>
        <ScrollView style={styles.chat} contentContainerStyle={styles.chatContent} keyboardShouldPersistTaps="handled">
          {messages.length === 1 && <View style={styles.suggestions}>{["AI Agent क्या होता है?","Class 10 Science समझाओ","एक नया app idea दो"].map(item => <TouchableOpacity key={item} style={styles.suggestion} onPress={() => send(item)}><Text style={styles.suggestionText}>{item}  ›</Text></TouchableOpacity>)}</View>}
          {messages.map((m, i) => <View key={i} style={[styles.message, m.role === "user" ? styles.userMessage : styles.aiMessage]}><Text style={styles.messageLabel}>{m.role === "user" ? "YOU" : "YATHARTH AI"}</Text><Text style={styles.messageText}>{m.content}</Text></View>)}
          {busy && <View style={[styles.message, styles.aiMessage, styles.loading]}><ActivityIndicator color="#73d7ff"/><Text style={styles.loadingText}>Yatharth AI सोच रहा है…</Text></View>}
          {!!error && <View style={styles.error}><Text style={styles.errorText}>{error}</Text><Text style={styles.errorHint}>सर्वर सेटअप पूरा होने के बाद AI जवाब देगा।</Text></View>}
        </ScrollView>
        <View style={styles.composerWrap}>
          <TextInput value={input} onChangeText={setInput} placeholder="अपना सवाल लिखें…" placeholderTextColor="#71809f" style={styles.input} multiline maxLength={2000} editable={!busy} onSubmitEditing={() => send()} />
          <TouchableOpacity style={[styles.send, (!input.trim() || busy) && styles.sendDisabled]} onPress={() => send()} disabled={!input.trim() || busy}><Text style={styles.sendText}>↑</Text></TouchableOpacity>
        </View>
        <Text style={styles.disclaimer}>AI के जवाबों को ज़रूरी होने पर भरोसेमंद स्रोत से जाँचें।</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#081226"},container:{flex:1,paddingHorizontal:18},
  header:{height:68,flexDirection:"row",alignItems:"center",gap:11,borderBottomWidth:1,borderBottomColor:"#1c2b49"},
  brandMark:{width:39,height:39,borderRadius:13,backgroundColor:"#152b4b",borderWidth:1,borderColor:"#3a9dcc",alignItems:"center",justifyContent:"center"},
  brandGlyph:{color:"#76dcff",fontSize:23},brand:{color:"#f2f7ff",fontSize:16,fontWeight:"900",letterSpacing:1.3},brandAccent:{color:"#75d8ff"},
  subBrand:{color:"#7486a8",fontSize:8,letterSpacing:1.4,marginTop:3},online:{flexDirection:"row",alignItems:"center",gap:5,padding:7,borderRadius:20,backgroundColor:"#102b2d"},
  dot:{width:6,height:6,borderRadius:3,backgroundColor:"#4fe0ad"},onlineText:{color:"#75e6c2",fontSize:8,fontWeight:"800",letterSpacing:1},
  hero:{paddingTop:24,paddingBottom:16},eyebrow:{color:"#77cfff",fontSize:9,fontWeight:"800",letterSpacing:2},heroTitle:{color:"#f4f7ff",fontSize:30,fontWeight:"900",marginTop:9},accent:{color:"#71d7ff"},
  heroCopy:{color:"#91a1c0",fontSize:13,marginTop:5},chat:{flex:1},chatContent:{paddingTop:8,paddingBottom:18,gap:12},
  suggestions:{gap:8,marginBottom:5},suggestion:{borderWidth:1,borderColor:"#254566",backgroundColor:"#0e203a",borderRadius:12,padding:13},suggestionText:{color:"#bcecff",fontSize:12,fontWeight:"600"},
  message:{maxWidth:"92%",padding:14,borderRadius:16},aiMessage:{alignSelf:"flex-start",backgroundColor:"#10213b",borderWidth:1,borderColor:"#213d5c",borderTopLeftRadius:5},
  userMessage:{alignSelf:"flex-end",backgroundColor:"#17466a",borderWidth:1,borderColor:"#27729a",borderTopRightRadius:5},messageLabel:{fontSize:8,fontWeight:"900",letterSpacing:1.5,color:"#77cfff",marginBottom:7},
  messageText:{fontSize:14,lineHeight:22,color:"#edf5ff"},loading:{flexDirection:"row",alignItems:"center",gap:9},loadingText:{color:"#a8c8df",fontSize:12},
  error:{padding:12,borderRadius:12,backgroundColor:"#38202c",borderWidth:1,borderColor:"#754052"},errorText:{color:"#ffc4d0",fontSize:12},errorHint:{color:"#c99aaa",fontSize:10,marginTop:5},
  composerWrap:{minHeight:58,flexDirection:"row",alignItems:"center",gap:9,padding:7,borderRadius:17,borderWidth:1,borderColor:"#2b4b6c",backgroundColor:"#0d1c34"},
  input:{flex:1,maxHeight:100,minHeight:40,paddingHorizontal:10,paddingVertical:9,color:"#f2f7ff",fontSize:14},send:{width:43,height:43,borderRadius:13,backgroundColor:"#39a9d7",alignItems:"center",justifyContent:"center"},sendDisabled:{opacity:.4},sendText:{fontSize:25,color:"#06152a",fontWeight:"900",marginTop:-3},
  disclaimer:{textAlign:"center",color:"#657694",fontSize:9,paddingTop:9,paddingBottom:5}
});
