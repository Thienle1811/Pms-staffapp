import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import {
    Bell,
    Calendar,
    Camera,
    CheckCircle,
    Clock,
    Droplet,
    Lock,
    LogOut,
    MapPin,
    User,
    Zap
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

// --- MOCK DATA (DỮ LIỆU GIẢ LẬP) ---

const MOCK_USERS = [
  { username: 'baove1', password: '123', role: 'BAO_VE', name: 'Nguyễn Văn A', team: 'Tổ Bảo Vệ' },
  { username: 'vesinh1', password: '123', role: 'VE_SINH', name: 'Trần Thị B', team: 'Tổ Vệ Sinh' },
];

const INITIAL_TASKS = [
  {
    id: 'T01',
    title: 'Sửa bóng đèn hành lang',
    location: 'Tầng 5 - Hành lang B',
    priority: 'NORMAL',
    status: 'PENDING', // PENDING, PROCESSING, DONE
    type: 'REPAIR',
    assigneeRole: 'VE_SINH',
    description: 'Bóng đèn nhấp nháy liên tục, cần thay mới.',
    time: '10:30 21/10/2025',
    images: []
  },
  {
    id: 'T02',
    title: 'Xử lý xe đỗ sai quy định',
    location: 'Hầm B1 - Cột A05',
    priority: 'HIGH',
    status: 'PROCESSING',
    type: 'SECURITY',
    assigneeRole: 'BAO_VE',
    description: 'Xe 65A-123.45 đỗ chắn lối đi thoát hiểm.',
    time: '08:15 21/10/2025',
    images: []
  },
  {
    id: 'T03',
    title: 'Ghi chỉ số Điện - Căn 501',
    location: 'Tầng 5 - Căn 501',
    priority: 'NORMAL',
    status: 'PENDING',
    type: 'METER_ELEC', // Task đặc biệt: Ghi điện
    assigneeRole: 'BAO_VE',
    description: 'Ghi nhận chỉ số điện tháng 10.',
    time: '09:00 21/10/2025',
    meterData: { oldIndex: 1200, newIndex: null, image: null, unit: 'kWh' }
  },
  {
    id: 'T04',
    title: 'Ghi chỉ số Nước - Căn 501',
    location: 'Tầng 5 - Căn 501',
    priority: 'NORMAL',
    status: 'PENDING',
    type: 'METER_WATER', // Task đặc biệt: Ghi nước
    assigneeRole: 'BAO_VE',
    description: 'Ghi nhận chỉ số nước tháng 10.',
    time: '09:05 21/10/2025',
    meterData: { oldIndex: 50, newIndex: null, image: null, unit: 'm3' }
  }
];

const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'Thông báo họp giao ban', content: 'Họp toàn đội vào 8:00 sáng mai tại phòng BQL.', time: '2 giờ trước', isRead: false },
  { id: 2, title: 'Cảnh báo an ninh', content: 'Có người lạ lảng vảng khu vực sảnh B, các chốt chú ý.', time: '5 giờ trước', isRead: true },
];

// --- CONTEXT & UTILS ---

const AuthContext = React.createContext();

// --- SCREENS ---

// 1. MÀN HÌNH ĐĂNG NHẬP
const LoginScreen = ({ navigation }) => {
  const { signIn } = React.useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    const user = MOCK_USERS.find(u => u.username === username && u.password === password);
    if (user) {
      signIn(user);
    } else {
      Alert.alert('Lỗi đăng nhập', 'Tên đăng nhập hoặc mật khẩu không đúng.\nGợi ý: baove1/123 hoặc vesinh1/123');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <View style={styles.loginContent}>
        <Image 
          source={{ uri: 'https://cdn-icons-png.flaticon.com/512/968/968567.png' }} 
          style={styles.logo} 
        />
        <Text style={styles.appTitle}>PMS HỒNG LOAN</Text>
        <Text style={styles.appSubtitle}>Dành cho Nhân Viên Vận Hành</Text>

        <View style={styles.inputContainer}>
          <User color="#666" size={20} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Tên đăng nhập"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Lock color="#666" size={20} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.buttonPrimary} onPress={handleLogin}>
          <Text style={styles.buttonText}>ĐĂNG NHẬP</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>Hỗ trợ kỹ thuật: 0909.123.456</Text>
      </View>
    </KeyboardAvoidingView>
  );
};

// 2. MÀN HÌNH DANH SÁCH CÔNG VIỆC
const TaskListScreen = ({ navigation, route }) => {
  const { user } = React.useContext(AuthContext);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, PROCESSING, DONE

  // Filter tasks based on User Role and Status
  const filteredTasks = useMemo(() => {
    let roleTasks = tasks.filter(t => t.assigneeRole === user.role);
    if (filter === 'ALL') return roleTasks;
    return roleTasks.filter(t => t.status === filter);
  }, [tasks, filter, user.role]);

  const getPriorityColor = (priority) => {
    if (priority === 'HIGH') return '#FF4D4F';
    if (priority === 'NORMAL') return '#1890FF';
    return '#52C41A';
  };

  const getStatusText = (status) => {
    if (status === 'PENDING') return 'Chờ xử lý';
    if (status === 'PROCESSING') return 'Đang làm';
    return 'Hoàn thành';
  };

  const renderTaskItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.taskCard} 
      onPress={() => navigation.navigate('TaskDetail', { task: item, updateTask: handleUpdateTask })}
    >
      <View style={styles.taskHeader}>
        <View style={[styles.badge, { backgroundColor: getPriorityColor(item.priority) }]}>
          <Text style={styles.badgeText}>{item.priority === 'HIGH' ? 'KHẨN CẤP' : 'Thường'}</Text>
        </View>
        <Text style={[styles.statusText, { 
          color: item.status === 'DONE' ? '#52C41A' : '#FAAD14' 
        }]}>{getStatusText(item.status)}</Text>
      </View>
      
      <Text style={styles.taskTitle}>{item.title}</Text>
      
      <View style={styles.rowInfo}>
        <MapPin size={14} color="#666" />
        <Text style={styles.taskInfo}>{item.location}</Text>
      </View>
      
      <View style={styles.rowInfo}>
        <Clock size={14} color="#666" />
        <Text style={styles.taskInfo}>{item.time}</Text>
      </View>

      {/* Icon phân loại task */}
      <View style={styles.taskTypeIcon}>
        {item.type === 'METER_ELEC' && <Zap size={20} color="#FAAD14" />}
        {item.type === 'METER_WATER' && <Droplet size={20} color="#1890FF" />}
        {item.type === 'REPAIR' && <User size={20} color="#666" />}
      </View>
    </TouchableOpacity>
  );

  const handleUpdateTask = (taskId, newStatus, extraData = {}) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, status: newStatus, ...extraData };
      }
      return t;
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Công việc</Text>
        <Text style={styles.headerSubtitle}>Xin chào, {user.name}</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {['ALL', 'PENDING', 'PROCESSING', 'DONE'].map((f) => (
          <TouchableOpacity 
            key={f} 
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'ALL' ? 'Tất cả' : f === 'PENDING' ? 'Mới' : f === 'PROCESSING' ? 'Đang làm' : 'Xong'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>Không có công việc nào.</Text>}
      />
    </SafeAreaView>
  );
};

// 3. MÀN HÌNH CHI TIẾT CÔNG VIỆC & GHI ĐIỆN NƯỚC
const TaskDetailScreen = ({ route, navigation }) => {
  const { task, updateTask } = route.params;
  const [status, setStatus] = useState(task.status);
  
  // State cho ghi điện nước
  const [meterIndex, setMeterIndex] = useState('');
  const [meterImage, setMeterImage] = useState(task.meterData?.image);
  const [warning, setWarning] = useState(null);

  // Giả lập chụp ảnh
  const handleTakePhoto = () => {
    Alert.alert('Demo', 'Đã mở Camera (Giả lập). Ảnh đã được chụp!');
    setMeterImage('https://via.placeholder.com/300x200.png?text=Meter+Photo');
  };

  const handleAccept = () => {
    setStatus('PROCESSING');
    updateTask(task.id, 'PROCESSING');
    Alert.alert('Thành công', 'Đã nhận việc!');
  };

  const handleComplete = () => {
    // Logic hoàn thành thường
    Alert.alert('Xác nhận', 'Bạn có chắc chắn đã hoàn thành công việc?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đồng ý', onPress: () => {
          setStatus('DONE');
          updateTask(task.id, 'DONE');
          navigation.goBack();
        }}
    ]);
  };

  const handleSubmitMeter = () => {
    // VALIDATION LOGIC (Quan trọng theo BRD)
    const oldIdx = task.meterData.oldIndex;
    const newIdx = parseFloat(meterIndex);

    if (!meterIndex) {
      Alert.alert('Lỗi', 'Vui lòng nhập chỉ số mới');
      return;
    }
    if (!meterImage) {
      Alert.alert('Lỗi', 'Bắt buộc phải chụp ảnh đồng hồ');
      return;
    }
    if (newIdx < oldIdx) {
      Alert.alert('Cảnh báo lỗi', 'Chỉ số mới KHÔNG THỂ NHỎ HƠN chỉ số cũ!');
      return;
    }

    const usage = newIdx - oldIdx;
    // Giả sử mức tiêu thụ trung bình tháng trước là 40 (fake logic)
    const avgUsage = 40; 
    
    if (usage > avgUsage * 1.5 || usage < avgUsage * 0.5) {
       Alert.alert(
         'Cảnh báo bất thường', 
         `Mức tiêu thụ ${usage} ${task.meterData.unit} chênh lệch > 50% so với trung bình. Vui lòng kiểm tra lại.`,
         [
           { text: 'Kiểm tra lại', style: 'cancel' },
           { text: 'Vẫn xác nhận', onPress: () => processSubmitMeter(newIdx) }
         ]
       );
    } else {
      processSubmitMeter(newIdx);
    }
  };

  const processSubmitMeter = (newIdx) => {
    setStatus('DONE');
    updateTask(task.id, 'DONE', { 
      meterData: { ...task.meterData, newIndex: newIdx, image: meterImage } 
    });
    Alert.alert('Thành công', 'Đã ghi nhận chỉ số!');
    navigation.goBack();
  };

  const isMeterTask = task.type.includes('METER');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{paddingBottom: 40}}>
      {/* Info Section */}
      <View style={styles.section}>
        <Text style={styles.detailTitle}>{task.title}</Text>
        <View style={styles.rowInfo}>
          <MapPin size={16} color="#666" />
          <Text style={styles.detailText}>{task.location}</Text>
        </View>
        <View style={styles.rowInfo}>
          <Clock size={16} color="#666" />
          <Text style={styles.detailText}>{task.time}</Text>
        </View>
        <Text style={styles.descriptionLabel}>Mô tả:</Text>
        <Text style={styles.descriptionText}>{task.description}</Text>
      </View>

      {/* Special UI for Meter Reading */}
      {isMeterTask && status !== 'DONE' && (
        <View style={styles.meterContainer}>
          <Text style={styles.sectionHeader}>NHẬP CHỈ SỐ {task.type === 'METER_ELEC' ? 'ĐIỆN' : 'NƯỚC'}</Text>
          
          <View style={styles.meterRow}>
            <Text style={styles.meterLabel}>Chỉ số cũ:</Text>
            <Text style={styles.meterValue}>{task.meterData.oldIndex} {task.meterData.unit}</Text>
          </View>

          <View style={styles.meterRow}>
             <Text style={styles.meterLabel}>Chỉ số mới:</Text>
             <TextInput 
                style={styles.meterInput}
                keyboardType="numeric"
                placeholder="Nhập số..."
                value={meterIndex}
                onChangeText={setMeterIndex}
             />
          </View>

          <TouchableOpacity style={styles.cameraButton} onPress={handleTakePhoto}>
            <Camera color="#FFF" size={24} />
            <Text style={styles.cameraButtonText}>
              {meterImage ? 'Chụp lại ảnh' : 'Chụp ảnh đồng hồ (Bắt buộc)'}
            </Text>
          </TouchableOpacity>
          
          {meterImage && (
             <Image source={{ uri: meterImage }} style={styles.previewImage} />
          )}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        {status === 'PENDING' && (
          <TouchableOpacity style={styles.buttonPrimary} onPress={handleAccept}>
            <Text style={styles.buttonText}>NHẬN VIỆC</Text>
          </TouchableOpacity>
        )}

        {status === 'PROCESSING' && !isMeterTask && (
          <TouchableOpacity style={styles.buttonSuccess} onPress={handleComplete}>
            <Text style={styles.buttonText}>HOÀN THÀNH</Text>
          </TouchableOpacity>
        )}

        {status === 'PROCESSING' && isMeterTask && (
          <TouchableOpacity style={styles.buttonSuccess} onPress={handleSubmitMeter}>
            <Text style={styles.buttonText}>GỬI KẾT QUẢ</Text>
          </TouchableOpacity>
        )}

        {status === 'DONE' && (
           <View style={styles.doneMessage}>
             <CheckCircle color="green" size={24} />
             <Text style={{marginLeft: 8, color: 'green', fontWeight: 'bold'}}>Công việc đã hoàn thành</Text>
           </View>
        )}
      </View>
    </ScrollView>
  );
};

// 4. CÁC MÀN HÌNH PHỤ
const ScheduleScreen = () => (
  <View style={styles.centerScreen}>
    <Calendar size={64} color="#1890FF" />
    <Text style={styles.screenTitle}>Lịch Trực Tháng 10</Text>
    <View style={styles.scheduleCard}>
      <Text style={styles.dateText}>Hôm nay: 21/10/2025</Text>
      <View style={styles.shiftRow}>
        <Text style={styles.shiftLabel}>Ca trực:</Text>
        <Text style={styles.shiftValue}>Ca 1 (06:00 - 14:00)</Text>
      </View>
      <View style={styles.shiftRow}>
        <Text style={styles.shiftLabel}>Đồng đội:</Text>
        <Text style={styles.shiftValue}>Trần Thị B, Lê Văn C</Text>
      </View>
    </View>
  </View>
);

const NotificationScreen = () => (
  <FlatList
    data={MOCK_NOTIFICATIONS}
    keyExtractor={item => item.id.toString()}
    renderItem={({ item }) => (
      <View style={[styles.notiItem, !item.isRead && styles.notiUnread]}>
        <View style={styles.notiIcon}>
          <Bell color={item.isRead ? '#999' : '#1890FF'} size={24} />
        </View>
        <View style={{flex: 1}}>
          <Text style={styles.notiTitle}>{item.title}</Text>
          <Text style={styles.notiContent}>{item.content}</Text>
          <Text style={styles.notiTime}>{item.time}</Text>
        </View>
      </View>
    )}
  />
);

const ProfileScreen = ({ navigation }) => {
  const { user, signOut } = React.useContext(AuthContext);
  return (
    <View style={styles.centerScreen}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user.name.charAt(0)}</Text>
      </View>
      <Text style={styles.profileName}>{user.name}</Text>
      <Text style={styles.profileRole}>{user.team}</Text>
      
      <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
        <LogOut color="#FFF" size={20} />
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </View>
  );
};

// --- NAVIGATION STACKS ---

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#1890FF' }}>
      <Tab.Screen 
        name="Tasks" 
        component={TaskListScreen} 
        options={{ 
          tabBarLabel: 'Công việc',
          tabBarIcon: ({color}) => <CheckCircle color={color} size={24} />
        }} 
      />
      <Tab.Screen 
        name="Schedule" 
        component={ScheduleScreen} 
        options={{ 
          tabBarLabel: 'Lịch trực',
          tabBarIcon: ({color}) => <Calendar color={color} size={24} />
        }} 
      />
      <Tab.Screen 
        name="Notifications" 
        component={NotificationScreen} 
        options={{ 
          tabBarLabel: 'Thông báo',
          tabBarIcon: ({color}) => <Bell color={color} size={24} />,
          tabBarBadge: 1
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          tabBarLabel: 'Cá nhân',
          tabBarIcon: ({color}) => <User color={color} size={24} />
        }} 
      />
    </Tab.Navigator>
  );
};

export default function App() {
  const [state, dispatch] = React.useReducer(
    (prevState, action) => {
      switch (action.type) {
        case 'RESTORE_TOKEN': return { ...prevState, userToken: action.token, isLoading: false };
        case 'SIGN_IN': return { ...prevState, isSignout: false, userToken: action.token, user: action.user };
        case 'SIGN_OUT': return { ...prevState, isSignout: true, userToken: null, user: null };
      }
    },
    { isLoading: true, isSignout: false, userToken: null, user: null }
  );

  const authContext = React.useMemo(() => ({
    signIn: async (data) => dispatch({ type: 'SIGN_IN', token: 'dummy-auth-token', user: data }),
    signOut: () => dispatch({ type: 'SIGN_OUT' }),
    user: state.user
  }), [state.user]);

  return (
    <AuthContext.Provider value={authContext}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {state.userToken == null ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen 
                name="TaskDetail" 
                component={TaskDetailScreen} 
                options={{ headerShown: true, title: 'Chi tiết công việc' }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centerScreen: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  
  // Login Styles
  loginContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#FFF' },
  logo: { width: 100, height: 100, marginBottom: 20 },
  appTitle: { fontSize: 24, fontWeight: 'bold', color: '#1890FF', marginBottom: 5 },
  appSubtitle: { fontSize: 16, color: '#666', marginBottom: 40 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DDD', borderRadius: 8, paddingHorizontal: 10, marginBottom: 15, width: '100%', height: 50 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: '100%' },
  buttonPrimary: { backgroundColor: '#1890FF', width: '100%', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonSuccess: { backgroundColor: '#52C41A', width: '100%', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  footerText: { marginTop: 30, color: '#999' },

  // Header
  header: { padding: 20, backgroundColor: '#FFF', paddingBottom: 10 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  headerSubtitle: { fontSize: 16, color: '#666' },

  // Filter
  filterContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#FFF' },
  filterTab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginRight: 10, backgroundColor: '#F0F0F0' },
  filterTabActive: { backgroundColor: '#E6F7FF', borderWidth: 1, borderColor: '#1890FF' },
  filterText: { color: '#666' },
  filterTextActive: { color: '#1890FF', fontWeight: 'bold' },

  // Task List
  listContent: { padding: 15 },
  taskCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 15, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  taskTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  rowInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  taskInfo: { marginLeft: 8, color: '#666', fontSize: 14 },
  taskTypeIcon: { position: 'absolute', bottom: 15, right: 15 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },

  // Task Detail
  section: { backgroundColor: '#FFF', padding: 20, marginBottom: 10 },
  detailTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  detailText: { fontSize: 16, marginLeft: 8, color: '#333' },
  descriptionLabel: { marginTop: 15, fontWeight: 'bold', color: '#333' },
  descriptionText: { marginTop: 5, color: '#555', lineHeight: 22 },
  actionContainer: { padding: 20 },
  doneMessage: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 20 },
  
  // Meter Styles
  meterContainer: { backgroundColor: '#FFF', padding: 20, marginTop: 10 },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', color: '#1890FF', marginBottom: 15, textTransform: 'uppercase' },
  meterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  meterLabel: { fontSize: 16, color: '#333' },
  meterValue: { fontSize: 16, fontWeight: 'bold' },
  meterInput: { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 10, width: 120, textAlign: 'right', fontSize: 16 },
  cameraButton: { flexDirection: 'row', backgroundColor: '#666', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  cameraButtonText: { color: '#FFF', marginLeft: 8, fontWeight: 'bold' },
  previewImage: { width: '100%', height: 200, borderRadius: 8, marginTop: 15, backgroundColor: '#EEE' },

  // Schedule
  scheduleCard: { backgroundColor: '#FFF', width: '100%', padding: 20, borderRadius: 12, marginTop: 20, elevation: 2 },
  dateText: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#1890FF', textAlign: 'center' },
  shiftRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 10 },
  shiftLabel: { color: '#666' },
  shiftValue: { fontWeight: 'bold', color: '#333' },

  // Notifications
  notiItem: { flexDirection: 'row', padding: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  notiUnread: { backgroundColor: '#E6F7FF' },
  notiIcon: { marginRight: 15, justifyContent: 'center' },
  notiTitle: { fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
  notiContent: { color: '#666', fontSize: 13, marginBottom: 4 },
  notiTime: { color: '#999', fontSize: 12 },

  // Profile
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#1890FF', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  profileName: { fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
  profileRole: { fontSize: 16, color: '#666', marginBottom: 30 },
  logoutButton: { flexDirection: 'row', backgroundColor: '#FF4D4F', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25, alignItems: 'center' },
  logoutText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8 },
});