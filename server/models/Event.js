
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        // Event basic details
        eventName: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        // Event date and time
        eventDate: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        endTime: {
            type: String,
            required: true
        },

        // Event location
        venue: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            default: ''
        },

        // Event banner
        banner: {
            type: String,
            default: ''
        },

        // Organization relationship
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Organization',
            required: true
        },

        // Ticket Categories & Capacity
        ticketCategories: {
            type: [
                {
                    name: {
                        type: String,
                        required: true,
                        trim: true
                    },

                    description: {
                        type: String,
                        default: ''
                    },

                    price: {
                        type: Number,
                        required: true,
                        min: 0
                    },

                    capacity: {
                        type: Number,
                        required: true,
                        min: 1
                    },

                    sold: {
                        type: Number,
                        default: 0,
                        min: 0
                    },

                    isActive: {
                        type: Boolean,
                        default: true
                    }
                }
            ],
            default: []
        },

        // Event status
        status: {
            type: String,
            enum: ['Draft', 'Published', 'Cancelled'],
            default: 'Draft'
        },

        // LANDING PAGE BUILDER
        landingPage: {
            template: {
                type: String,
                enum: ['modern', 'classic', 'minimal'],
                default: 'modern'
            },

            isPublished: {
                type: Boolean,
                default: false
            },

            publishedAt: {
                type: Date,
                default: null
            },

            heading: {
                type: String,
                default: ''
            },

            subheading: {
                type: String,
                default: ''
            },

            heroImage: {
                type: String,
                default: ''
            },

            highlights: {
                type: [String],
                default: []
            },

            sections: [
                {
                    sectionType: {
                        type: String,
                        enum: [
                            'about',
                            'schedule',
                            'speakers',
                            'sponsors',
                            'venue',
                            'faqs',
                            'contact',
                            'highlights'
                        ],
                        required: true
                    },

                    title: {
                        type: String,
                        default: ''
                    },

                    content: {
                        type: mongoose.Schema.Types.Mixed,
                        default: ''
                    },

                    order: {
                        type: Number,
                        default: 0
                    },

                    isVisible: {
                        type: Boolean,
                        default: true
                    }
                }
            ],

            theme: {
                primaryColor: {
                    type: String,
                    default: '#2563EB'
                },

                secondaryColor: {
                    type: String,
                    default: '#FFFFFF'
                },

                backgroundColor: {
                    type: String,
                    default: '#FFFFFF'
                },

                fontFamily: {
                    type: String,
                    default: 'Arial'
                }
            }
        }
    },
    {
        timestamps: true
    }
);

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
