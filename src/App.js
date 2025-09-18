

import React, { useEffect, useState } from 'react';
import {
  Layout,
  Row,
  Col,
  Card,
  Avatar,
  Input,
  Spin,
  Typography,
  Button,
  Modal,
  Form,
  Tooltip,
} from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, GlobalOutlined } from '@ant-design/icons';
import './App.css';

const { Header, Content } = Layout;
const { Search } = Input;
const { Title, Text } = Typography;

function AvatarUrl(username){
  return `https://avatars.dicebear.com/v2/avataaars/${encodeURIComponent(username)}.svg?options[mood][]=happy`;
}

function ProfileCard({user, selected, onSelect}){
  return (
    <Card
      hoverable
      className={`profile-card ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(user)}
    >
      <div className="card-inner">
        <Avatar src={AvatarUrl(user.username)} size={64} alt={user.username} />
        <div className="card-meta">
          <Title level={5} className="card-title">{user.name}</Title>
          <Text className="card-sub">@{user.username}</Text>
          <div className="card-row"><MailOutlined /> <Text className="small">{user.email}</Text></div>
          <div className="card-row"><PhoneOutlined /> <Text className="small">{user.phone}</Text></div>
        </div>
      </div>
      <div className="card-footer">
        <Text className="addr">{user.address.street}, {user.address.suite}</Text>
        <Text className="company">{user.company.name}</Text>
      </div>
    </Card>
  )
}

export default function App(){
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [notes, setNotes] = useState({});
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(()=>{
    let mounted = true;
    async function fetchUsers(){
      setLoading(true);
      try{
        const res = await fetch('https://jsonplaceholder.typicode.com/users');
        if(!res.ok) throw new Error('Network error');
        const data = await res.json();
        if(mounted){
          setUsers(data);
          setSelectedUser(data[0] || null);
        }
      }catch(err){
        setError(err.message);
      }finally{
        if(mounted) setLoading(false);
      }
    }
    fetchUsers();
    return ()=> mounted = false;
  },[]);

  const filtered = users.filter(u => {
    const q = query.trim().toLowerCase();
    if(!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.company.name.toLowerCase().includes(q)
    )
  });

  function handleSelect(user){
    // on mobile we open modal
    const isMobile = window.innerWidth < 768;
    setSelectedUser(user);
    if(isMobile) setIsModalVisible(true);
  }

  function handleSaveNote(values){
    if(!selectedUser) return;
    setNotes(prev => ({...prev, [selectedUser.id]: values.note || ''}));
    setIsModalVisible(false);
  }

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <div className="logo">User Profiles</div>
        <div className="header-actions">
          <Search placeholder="Search by name, username, email or company" onSearch={v=>setQuery(v)} onChange={e=>setQuery(e.target.value)} style={{width:400, maxWidth:'60vw'}} enterButton />
        </div>
      </Header>

      <Content style={{padding: '24px'}}>
        {loading ? (
          <div className="center-spin"><Spin size="large" /></div>
        ) : error ? (
          <div className="center-spin"><Text type="danger">Error: {error}</Text></div>
        ) : (
          <Row gutter={[16,16]}>
            <Col xs={24} lg={16}>
              <Row gutter={[16,16]}>
                {filtered.map(u => (
                  <Col xs={24} sm={12} md={12} lg={12} xl={8} key={u.id}>
                    <ProfileCard user={u} selected={selectedUser?.id===u.id} onSelect={handleSelect} />
                  </Col>
                ))}
              </Row>
            </Col>

            <Col xs={0} lg={8}>
              <div className="detail-panel">
                {selectedUser ? (
                  <div>
                    <div className="detail-header">
                      <Avatar src={AvatarUrl(selectedUser.username)} size={96} alt={selectedUser.username} />
                      <div className="detail-meta">
                        <Title level={4}>{selectedUser.name}</Title>
                        <Text type="secondary">@{selectedUser.username}</Text>
                        <div className="detail-row"><MailOutlined /> <Text>{selectedUser.email}</Text></div>
                        <div className="detail-row"><PhoneOutlined /> <Text>{selectedUser.phone}</Text></div>
                        <div className="detail-row"><GlobalOutlined /> <Text>{selectedUser.website}</Text></div>
                      </div>
                    </div>

                    <div className="detail-body">
                      <Title level={5}>Address</Title>
                      <Text>{selectedUser.address.street}, {selectedUser.address.suite}</Text>
                      <br />
                      <Text>{selectedUser.address.city} - {selectedUser.address.zipcode}</Text>

                      <div style={{marginTop:16}}>
                        <Title level={5}>Company</Title>
                        <Text>{selectedUser.company.name}</Text>
                      </div>

                      <div style={{marginTop:20}}>
                        <Title level={5}>Notes</Title>
                        <Text>{notes[selectedUser.id] || 'No notes yet.'}</Text>
                        <div style={{marginTop:12}}>
                          <Button type="primary" onClick={()=> setIsModalVisible(true)}>Add / Edit Note</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Text>Select a user to see details</Text>
                )}
              </div>
            </Col>

          </Row>
        )}
      </Content>

      <Modal
        title={selectedUser ? selectedUser.name : 'User'}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        {selectedUser && (
          <div>
            <div style={{display:'flex', gap:12, alignItems:'center', marginBottom:12}}>
              <Avatar src={AvatarUrl(selectedUser.username)} size={64} />
              <div>
                <Title level={5}>{selectedUser.name}</Title>
                <Text type="secondary">@{selectedUser.username}</Text>
              </div>
            </div>

            <Form layout="vertical" onFinish={handleSaveNote} initialValues={{note: notes[selectedUser.id] || ''}}>
              <Form.Item name="note" label="Note">
                <Input.TextArea rows={4} />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit">Save</Button>
                <Button style={{marginLeft:8}} onClick={() => setIsModalVisible(false)}>Cancel</Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </Layout>
  )
}





