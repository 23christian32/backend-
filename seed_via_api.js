async function seedVehicles() {
    const vehicles = [
        // Cars
        { make: 'Mercedes-Benz', model: 'C-Class', year: 2023, price: 45000, image_url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=1000&auto=format&fit=crop', description: 'Luxury sedan with advanced technology.', specs: '2.0L Turbo • 255 HP' },
        { make: 'BMW', model: 'X5', year: 2024, price: 65000, image_url: 'https://images.unsplash.com/photo-1556189250-72ba954522a0?q=80&w=1000&auto=format&fit=crop', description: 'The ultimate sports activity vehicle.', specs: '3.0L I6 • 375 HP' },

        // Motorcycles
        { make: 'Ducati', model: 'Panigale V4', year: 2024, price: 24000, image_url: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=1000&auto=format&fit=crop', description: 'Pure racing adrenaline.', specs: '1103cc • 214 HP' },
        { make: 'Harley-Davidson', model: 'Iron 883', year: 2023, price: 11000, image_url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=1000&auto=format&fit=crop', description: 'Raw, blacked-out, stripped-down custom style.', specs: '883cc • Air-Cooled' },

        // Trucks
        { make: 'Ford', model: 'F-150 Raptor', year: 2024, price: 78000, image_url: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?q=80&w=1000&auto=format&fit=crop', description: 'High-performance off-road truck.', specs: '3.5L EcoBoost • 450 HP' },
        { make: 'Chevrolet', model: 'Silverado', year: 2023, price: 55000, image_url: 'https://images.unsplash.com/photo-1605893477799-b99e3b8b93fe?q=80&w=1000&auto=format&fit=crop', description: 'Strong, capable, and built to last.', specs: '5.3L V8 • 355 HP' }
    ];

    console.log('Seeding vehicles via API...');

    for (const v of vehicles) {
        try {
            const response = await fetch('http://localhost:3000/api/cars', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(v)
            });

            if (response.ok) {
                console.log(`Added ${v.make} ${v.model}`);
            } else {
                console.error(`Failed to add ${v.make} ${v.model}: ${response.statusText}`);
            }
        } catch (error) {
            console.error(`Error adding ${v.make} ${v.model}:`, error.message);
        }
    }
    console.log('Seeding complete.');
}

seedVehicles();
