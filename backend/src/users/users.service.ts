
import { Injectable, OnModuleInit } from '@nestjs/common';
import { User } from './entities/user.entity';
import * as fs from 'fs';
import * as path from 'path';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService implements OnModuleInit {
    private readonly dataPath = path.resolve(__dirname, '../../data/users.json');
    private users: User[] = [];

    async onModuleInit() {
        this.ensureDataDirectory();
        this.loadUsers();
    }

    private ensureDataDirectory() {
        const dir = path.dirname(this.dataPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    }

    private loadUsers() {
        if (fs.existsSync(this.dataPath)) {
            const data = fs.readFileSync(this.dataPath, 'utf8');
            try {
                this.users = JSON.parse(data);
            } catch (e) {
                this.users = [];
            }
        }
    }

    private saveUsers() {
        fs.writeFileSync(this.dataPath, JSON.stringify(this.users, null, 2));
    }

    async findOne(email: string): Promise<User | undefined> {
        return this.users.find(user => user.email === email);
    }

    async create(user: User): Promise<User> {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        const newUser = { ...user, password: hashedPassword, createdAt: new Date().toISOString() };
        this.users.push(newUser);
        this.saveUsers();

        // Return user without password
        const { password, ...result } = newUser;
        return result as User;
    }

    async update(email: string, updateData: Partial<User>): Promise<User | null> {
        const userIndex = this.users.findIndex(u => u.email === email);
        if (userIndex === -1) {
            return null;
        }

        const user = this.users[userIndex];
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }

        const updatedUser = { ...user, ...updateData };
        this.users[userIndex] = updatedUser;
        this.saveUsers();

        const { password, ...result } = updatedUser;
        return result as User;
    }
}
