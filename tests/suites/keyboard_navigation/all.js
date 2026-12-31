module('Keyboard Navigation (All)', {
    setup: function(){
        this.input = $('<input type="text">')
                        .appendTo('#qunit-fixture')
                        .datepicker({format: "dd-mm-yyyy"})
                        .focus(); // Activate for visibility checks
        this.dp = this.input.data('datepicker');
        this.picker = this.dp.picker;
    },
    teardown: function(){
        this.picker.remove();
    }
});

test('TAB hides picker', function(){
    var target;

    ok(this.picker.is(':visible'), 'Picker is visible');

    this.input.trigger({
        type: 'keydown',
        keyCode: 9
    });

    ok(this.picker.is(':not(:visible)'), 'Picker is hidden');
});

test('by day (right/left arrows) with daysOfWeekDisabled', function(){
    var target;

    this.input.val('04-03-2013');
    this.dp.setDaysOfWeekDisabled('0,6');
    this.dp.update();

    this.input.focus();

    // Navigation: -1 day left arrow key
    this.input.trigger({
        type: 'keydown',
        keyCode: 37
    });

    datesEqual(this.dp.viewDate, UTCDate(2013, 2, 1));
});

test('by day (right/left arrows) with datesDisabled', function(){
    var target;

    this.input.val('04-03-2013');
    this.dp.setDatesDisabled(['05-03-2013']);
    this.dp.update();

    this.input.focus();

    // Navigation: +1 day right arrow key
    this.input.trigger({
        type: 'keydown',
        keyCode: 39
    });

    datesEqual(this.dp.viewDate, UTCDate(2013, 2, 6));
});

test('Enter cannot select a day disabled by beforeShowDay', function(){
    var changes = 0,
        enter = $.Event('keydown', {keyCode: 13});
    this.dp._process_options({
        autoclose: true,
        beforeShowDay: function(date){
            return {enabled: date.getDate() !== 13};
        }
    });
    this.input.val('12-05-2026');
    this.dp.update();
    this.input.on('changeDate clearDate change', function(){ changes++; });

    this.input.trigger({type: 'keydown', keyCode: 39});
    equal(this.picker.find('.day.focused.disabled').text(), '13');
    this.input.trigger(enter);
    ok(enter.isDefaultPrevented(), 'Enter does not submit the form');
    equal(this.input.val(), '12-05-2026');
    equal(changes, 0, 'No change events');
    ok(this.picker.is(':visible'), 'Picker stays open');

    this.input.trigger({type: 'keydown', keyCode: 39});
    this.input.trigger({type: 'keydown', keyCode: 13});
    equal(this.input.val(), '14-05-2026', 'The next enabled day can be selected');
    ok(this.picker.is(':hidden'), 'Picker closes after a valid selection');
});

test('Enter without arrow navigation respects a disabled default day', function(){
    this.dp._process_options({
        beforeShowDay: function(){ return false; }
    });
    this.dp.update();
    this.input.trigger({type: 'keydown', keyCode: 13});
    equal(this.input.val(), '');
    equal(this.dp.dates.length, 0);
});

test('Enter cannot select a disabled day after navigating to another month', function(){
    this.dp._process_options({
        beforeShowDay: function(date){ return date.getDate() !== 13; }
    });
    this.input.val('12-05-2026');
    this.dp.update();
    this.input.trigger({type: 'keydown', keyCode: 39});
    this.picker.find('.datepicker-days .next').click();
    equal(this.picker.find('.day.focused').length, 0);
    this.input.trigger({type: 'keydown', keyCode: 13});
    equal(this.input.val(), '12-05-2026');
});
