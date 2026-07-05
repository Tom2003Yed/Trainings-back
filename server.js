import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());



const trainingSchema = new mongoose.Schema({
    title: String,
    master: String,
    date: String,
    time: String
})

const Training = mongoose.model('Training', trainingSchema);



const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    trainings: [trainingSchema],
    admin: Boolean
});

const User = mongoose.model('User', userSchema);



mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Mongo connected');
    })
    .catch(err => {
        console.error('Mongo error:', err);
    });





app.get('/users', (req, res) => {
    User.find()
        .then(users => res.json(users))
        .catch(err => res.status(500).json(err));
});

app.post('/users', (req, res) => {
    User.create(req.body)
        .then(user => res.json(user))
        .catch(err => res.status(500).json(err));
});

app.delete('/users/:id', (req, res) => {
    const id = req.params.id;
    User.findByIdAndDelete(id)
        .then(() => res.json({ message: 'User deleted' }))
        .catch(err => res.status(500).json(err));
});

app.put('/users/:id', (req, res) => {
    User.findOneAndUpdate({ _id: req.params.id }, req.body, { new: true })
        .then(updatedUser => res.json(updatedUser))
        .catch(err => res.status(500).json(err));
    // פה אפשר להשתמש ב PUSH$ כנראה 
});

app.put('/users/:id/cancelTraining', (req, res) => {
    const userId = req.params.id;
    const trainingId = req.body.trainingId;

    User.findOneAndUpdate(
        { _id: userId },
        { $pull: { trainings: { _id: trainingId } } },
        { new: true }
    )
        .then(updatedUser => {
            if (!updatedUser) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json(updatedUser);
        })
        .catch(err => res.status(500).json(err));
});





app.get('/trainings', (req, res) => {
    Training.find()
        .then(trainings => res.json(trainings))
        .catch(err => res.status(500).json(err));
});

app.get('/trainings/:id/book', (req, res) => {
    const id = req.params.id;
    Training.findOne({ _id: id })
        .then(found => {
            if (!found) {
                return res.status(404).json({ message: 'Training not found' });
            }
            res.json({
                message: 'Training booked successfully',
                training: found
            });
        })
        .catch(err => res.status(500).json(err));
});

app.post('/trainings', (req, res) => {
    const newTraining = req.body;
    Training.create(newTraining)
        .then(training => res.json(training))
        .catch(err => res.status(500).json(err));
});

app.delete('/trainings/:id/delete', (req, res) => {
    const id = req.params.id;
    Training.findByIdAndDelete(id)
        .then(() => res.json({ message: 'Training Deleted' }))
        .catch(err => res.status(500).json(err));
})





app.listen(port, () => {
    console.log(`server running on port ${port}`);
});